/**
 * Stage 4: write the playground's problem JSON from verified problems.
 *
 * One file per problem under `problems/leetcode/`, in the shape
 * `scripts/ingest-problems.mjs` documents: canonical `functionName`/`params`,
 * the surviving test cases with their reference outputs, and the verified
 * per-language solutions. The editor's starter is left to the SDK so it always
 * uses the language's conventional entry-point spelling.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { LanguageId } from '../../src/types';
import { adaptSolutions } from './adapt';
import { readCompanyMap } from './companies';
import type { RawProblem, VerifiedCase, VerifiedFile } from './model';
import { openTranslationMemory } from './translation-db';
import { applyTranslation, findCjk } from './translate';

/** Languages that share one doocs solution. */
const LANGUAGE_ALIASES: Partial<Record<LanguageId, LanguageId[]>> = {
  python3: ['python'],
};

/** One test case in the problem JSON: stringified args and expected text. */
function testCaseJson(testCase: { id: string; args: Record<string, unknown>; expected: string }) {
  return {
    id: testCase.id,
    args: Object.fromEntries(
      Object.entries(testCase.args).map(([name, value]) => [name, JSON.stringify(value)]),
    ),
    expected: testCase.expected,
  };
}

/** Tidies spacing the HTML converter can leave around inline markup. */
function cleanDescription(text: string): string {
  return text
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\*\*([^*\n]+)\*\*(?=[A-Za-z])/g, '**$1** ')
    .trim();
}

/** The problem JSON for one verified problem. */
function problemJson(
  raw: RawProblem,
  verified: VerifiedFile['problems'][string],
  solutions: Partial<Record<LanguageId, { code: string }>>,
  companies: string[],
): Record<string, unknown> {
  const languages: Record<string, { solution: string }> = {};
  for (const language of verified.languages) {
    const solution = solutions[language]?.code;
    if (!solution) continue;
    languages[language] = { solution };
    for (const alias of LANGUAGE_ALIASES[language] ?? []) languages[alias] = { solution };
  }
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    ...(raw.displayId ? { displayId: raw.displayId } : {}),
    group: raw.source,
    ...(companies.length ? { companies } : {}),
    difficulty: raw.difficulty,
    description: cleanDescription(raw.description),
    examples: raw.examples,
    functionName: raw.signature.functionName,
    // A snippet the parsers could not type still drives as a dynamic value;
    // the app schema requires a type name, so spell that case `any`.
    params: raw.signature.params.map((param) => ({
      ...param,
      type: param.type.trim() || 'any',
    })),
    ...(raw.signature.returns ? { returns: raw.signature.returns } : {}),
    testCases: verified.cases.map(testCaseJson),
    ...(Object.keys(languages).length ? { languages } : {}),
    tags: raw.tags,
    category: raw.category,
    url: raw.url,
    premium: raw.premium,
    constraints: raw.constraints,
    extra: { source: `doocs/${raw.source}` },
  };
}

/**
 * The cases one problem ships with: `--cases` caps the count and
 * `--case-bytes` drops cases whose serialized form is too large. At least one
 * case survives, so every problem remains runnable.
 */
function selectCases(
  cases: VerifiedCase[],
  options: { cases?: number; caseBytes?: number },
): VerifiedCase[] {
  const limited = options.cases ? cases.slice(0, options.cases) : cases;
  if (!options.caseBytes) return renumber(limited);
  const size = (testCase: VerifiedCase): number => JSON.stringify(testCase).length;
  const kept = limited.filter((testCase) => size(testCase) <= options.caseBytes!);
  const selected = kept.length
    ? kept
    : [limited.reduce((smallest, testCase) => (size(testCase) < size(smallest) ? testCase : smallest))];
  return renumber(selected);
}

/** Numbers the kept cases `case-1..case-N`, so the app always starts on case-1. */
function renumber(cases: VerifiedCase[]): VerifiedCase[] {
  return cases.map((testCase, index) => ({ ...testCase, id: `case-${index + 1}` }));
}

/** Writes every verified problem to `problems/leetcode/`. */
export function ingestProblems(
  root: string,
  options: {
    limit?: number;
    out?: string;
    cases?: number;
    caseBytes?: number;
    /** Fail instead of reporting when a written problem still contains Chinese. */
    strictCjk?: boolean;
    /** Adds the verified languages to the existing problem files instead of
     *  rewriting the set: the shipped statement, cases and other languages stay
     *  untouched, so a language-only run cannot invalidate them. */
    merge?: boolean;
    /** Restricts the run to these problem slugs. */
    slugs?: Set<string>;
  },
): void {
  const raws = JSON.parse(
    readFileSync(path.join(root, 'build/leetcode/raw.json'), 'utf8'),
  ) as RawProblem[];
  const verified = JSON.parse(
    readFileSync(path.join(root, 'build/leetcode/verified.json'), 'utf8'),
  ) as VerifiedFile;
  const companies = readCompanyMap(root);
  const memory = openTranslationMemory(root);
  const out = options.out ?? path.join(root, 'problems/leetcode');
  if (!options.merge) rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  let written = 0;
  let merged = 0;
  let parameterless = 0;
  const untranslated: string[] = [];
  for (const raw of raws) {
    if (options.limit && written >= options.limit) break;
    if (options.slugs && !options.slugs.has(raw.slug)) continue;
    const result = verified.problems[raw.slug];
    if (!result || !result.cases.length) continue;
    // A design-class problem the extractor could not model as a call has an
    // empty parameter list, so its only case carries no arguments and the app
    // schema rejects it. There is nothing to present, so it is left out.
    if (raw.signature.params.length === 0) {
      parameterless++;
      continue;
    }
    const adapted = adaptSolutions(raw);
    const solutions = Object.fromEntries(
      Object.entries(adapted)
        .filter(([, solution]) => solution?.code)
        .map(([language, solution]) => [language, { code: solution?.code ?? '' }]),
    ) as Partial<Record<LanguageId, { code: string }>>;
    const capped = { ...result, cases: selectCases(result.cases, options) };
    const translated = applyTranslation(raw, memory.lookup);
    const json = problemJson(translated, capped, solutions, companies.get(raw.slug) ?? []);
    const file = path.join(out, `${raw.slug}.json`);
    if (options.merge && existsSync(file)) {
      // Only missing languages change: already-ingested solutions are discarded,
      // and the existing cases stay untouched because every shipped language
      // was verified against them.
      const existing = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown> & {
        languages?: Record<string, { solution: string }>;
      };
      const current = `${JSON.stringify(existing, null, 1)}\n`;
      const shipped = existing.languages ?? {};
      const added = Object.fromEntries(
        Object.entries((json.languages as Record<string, { solution: string }> | undefined) ?? {})
          .filter(([language]) => !(language in shipped)),
      );
      const next = `${JSON.stringify({ ...existing, languages: { ...shipped, ...added } }, null, 1)}\n`;
      if (next !== current) writeFileSync(file, next);
      merged++;
      continue;
    }
    const remaining = findCjk(json);
    if (remaining.length) untranslated.push(`${raw.slug}: ${remaining.join(', ')}`);
    writeFileSync(file, `${JSON.stringify(json, null, 1)}\n`);
    written++;
  }
  memory.close();
  console.log(
    (options.merge
      ? `merged ${merged} problems into ${path.relative(root, out)}`
      : `wrote ${written} problems to ${path.relative(root, out)}`) +
      (parameterless ? `, skipped ${parameterless} without parameters` : ''),
  );
  if (!untranslated.length) return;
  console.log(`${untranslated.length} problems still contain Chinese:`);
  for (const line of untranslated.slice(0, 20)) console.log(`  ${line}`);
  if (untranslated.length > 20) console.log(`  ... and ${untranslated.length - 20} more`);
  if (options.strictCjk) {
    throw new Error(`${untranslated.length} problems still contain Chinese`);
  }
}
