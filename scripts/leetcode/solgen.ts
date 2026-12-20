/**
 * Fills the gaps in the solution matrix.
 *
 * doocs carries a different set of languages for every problem, so most
 * problems are missing most languages. Two stages close that:
 *
 * - `deriveSolutions` copies the slots that follow mechanically from a solution
 *   already present: Python from Python3 (the same runtime), JavaScript from a
 *   transpiled TypeScript (the harness compiles TypeScript by transpiling it
 *   anyway).
 * - `writeQueue` and `mergeSolutions` drive the rest. `writeQueue` writes
 *   batches of problems, each with its statement, its existing solutions as
 *   references and the starter template for every missing language; an author
 *   translates the references into those templates and `mergeSolutions` folds
 *   the answers into `scripts/leetcode/solutions/`, which `applySolutions`
 *   merges into the raw set.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { driverSpecFor } from '../../src/engine/driver/types';
import { entryPointFor, nativeType } from '../../src/engine/driver/signatures';
import { functionTemplate } from '../../src/engine/driver/templates';
import type { LanguageId, Problem, TestCase } from '../../src/types';
import { CHECKS, parsedCases, writeProgram } from '../programs';
import { readRawProblems } from './extract';
import { SOLUTION_LANGUAGES, type CasesFile, type GeneratedCase, type RawProblem } from './model';

/** Languages a translation is generated into, most valuable first. */
const TARGETS: LanguageId[] = SOLUTION_LANGUAGES;

/** Solutions quoted in a batch as translation sources, most useful first. */
const REFERENCES: LanguageId[] = [
  'python3',
  'java',
  'cpp',
  'go',
  'typescript',
  'javascript',
  'rust',
  'csharp',
];

/** One problem as handed to a translator. */
interface QueueItem {
  slug: string;
  title: string;
  difficulty: string;
  functionName: string;
  params: { name: string; type: string }[];
  returns?: string;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  references: Partial<Record<LanguageId, string>>;
  targets: Partial<Record<LanguageId, string>>;
  /** Entry point spelling and native types each target must declare. */
  signatures: Partial<Record<LanguageId, { entry: string; params: string; returns: string }>>;
}

/** One batch of problems to translate. */
interface QueueBatch {
  batch: string;
  /** Absolute path the answers belong in. */
  output: string;
  items: QueueItem[];
}

/** Languages whose entry point takes bare parameter names, with no annotations. */
const UNTYPED: ReadonlySet<LanguageId> = new Set<LanguageId>([
  'javascript',
  'python',
  'python3',
  'ruby',
  'php',
]);

/** Longest statement excerpt quoted in a batch. */
const DESCRIPTION_LIMIT = 1600;

/** Languages a problem is missing. */
function missingLanguages(problem: RawProblem, force?: ReadonlySet<string>): LanguageId[] {
  return TARGETS.filter((language) => !problem.solutions[language] || force?.has(language));
}

/** Plain-text statement excerpt, so a batch stays readable. */
function excerpt(problem: RawProblem): string {
  const text = problem.description
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return text.length > DESCRIPTION_LIMIT ? `${text.slice(0, DESCRIPTION_LIMIT)}…` : text;
}

/** The playground shape of a raw problem, with no cases attached. */
function problemFor(problem: RawProblem): Problem {
  return {
    id: problem.id,
    slug: problem.slug,
    title: problem.title,
    difficulty: problem.difficulty,
    description: '',
    examples: [],
    functionName: problem.signature.functionName,
    params: problem.signature.params,
    returns: problem.signature.returns,
    testCases: [],
  };
}

/** The driver spec a problem's templates and entry points are built from. */
function specFor(problem: RawProblem) {
  return driverSpecFor(problemFor(problem));
}

/** The starter template for one language, so the entry point matches the harness. */
function template(problem: RawProblem, language: LanguageId): string {
  return functionTemplate(language, specFor(problem));
}

/**
 * How the target language must spell the entry point. The starter templates
 * leave the return type loose on purpose, so it is given explicitly here.
 */
function signature(
  problem: RawProblem,
  language: LanguageId,
): { entry: string; params: string; returns: string } {
  const spec = specFor(problem);
  const entry = entryPointFor(language, spec);
  // Languages without type annotations take bare parameter names.
  const params = UNTYPED.has(language)
    ? spec.params.map((param) => param.name).join(', ')
    : entry.args;
  return { entry: entry.name, params, returns: nativeType(language, spec.returns) };
}

/** The reference solutions quoted for one problem. */
function references(
  problem: RawProblem,
  exclude: readonly LanguageId[] = [],
): Partial<Record<LanguageId, string>> {
  const quoted: Partial<Record<LanguageId, string>> = {};
  for (const language of REFERENCES) {
    // A language being rewritten is not a reference: handing the model the
    // answer it is meant to replace is how a broken solution survives a round.
    if (exclude.includes(language)) continue;
    const code = problem.solutions[language];
    if (code) quoted[language] = code;
    if (Object.keys(quoted).length === 2) break;
  }
  return quoted;
}

/**
 * Copies the slots that follow from a solution already present.
 *
 * Python and Python3 run the same interpreter, and the TypeScript harness
 * transpiles with `transpileModule` and never type-checks, so a solution that
 * runs as TypeScript runs as JavaScript once its annotations are stripped.
 *
 * The output goes to the build directory, not the staged set: it is a pure
 * function of the source set and the transpiler, so committing it would only
 * add thousands of files that `derive` reproduces exactly.
 */
export function deriveSolutions(root: string): void {
  const problems = readRawProblems(root);
  const dir = path.join(root, 'build', 'leetcode', 'derived');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  let python = 0;
  let javascript = 0;
  let typescript = 0;
  for (const problem of problems) {
    const derived: Partial<Record<LanguageId, string>> = {};
    if (problem.solutions.python3 && !problem.solutions.python) {
      derived.python = problem.solutions.python3;
      python++;
    }
    // The TypeScript harness transpiles and never type-checks, so plain
    // JavaScript is a valid TypeScript program.
    if (problem.solutions.javascript && !problem.solutions.typescript) {
      derived.typescript = problem.solutions.javascript;
      typescript++;
    }
    if (problem.solutions.typescript && !problem.solutions.javascript) {
      const code = ts.transpileModule(problem.solutions.typescript, {
        compilerOptions: {
          target: ts.ScriptTarget.ES2020,
          module: ts.ModuleKind.ESNext,
          removeComments: false,
        },
        fileName: 'solution.ts',
      }).outputText.trim();
      if (code) {
        derived.javascript = code;
        javascript++;
      }
    }
    if (!Object.keys(derived).length) continue;
    const file = path.join(dir, `${problem.slug}.json`);
    const existing = existsSync(file)
      ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>)
      : {};
    writeFileSync(file, `${JSON.stringify({ ...derived, ...existing }, null, 1)}\n`);
  }
  console.log(`derived ${python} python, ${javascript} javascript and ${typescript} typescript solutions`);
}

/**
 * Writes translation batches under `build/leetcode/solgen/batches`.
 *
 * `languages` caps how many target languages one problem carries in a batch.
 * Taking the first `n` missing languages in priority order raises every
 * problem's language floor a step at a time, so an interrupted run still leaves
 * the whole set more usable than it found it.
 */
export function writeQueue(
  root: string,
  options: {
    problems?: number;
    languages?: number;
    slugs?: ReadonlySet<string>;
    /** Languages to request even where the problem already carries one, for a
     *  solution that exists but does not survive verification. */
    force?: ReadonlySet<string>;
  },
): void {
  const problems = readRawProblems(root).filter(
    (problem) => !problem.skip && (!options.slugs || options.slugs.has(problem.slug)),
  );
  const cap = options.languages ?? TARGETS.length;
  const ranked = problems
    .map((problem) => ({ problem, missing: missingLanguages(problem, options.force).slice(0, cap) }))
    .filter((entry) => entry.missing.length > 0)
    .sort((left, right) => {
      const leftHave = Object.keys(left.problem.solutions).length;
      const rightHave = Object.keys(right.problem.solutions).length;
      return leftHave - rightHave || left.problem.id - right.problem.id;
    });
  const perBatch = options.problems ?? 8;
  const dir = path.join(root, 'build', 'leetcode', 'solgen');
  const batchDir = path.join(dir, 'batches');
  const outDir = path.join(dir, 'out');
  mkdirSync(batchDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });
  let batches = 0;
  let items = 0;
  let slots = 0;
  for (let start = 0; start < ranked.length; start += perBatch) {
    const group = ranked.slice(start, start + perBatch);
    const id = `b${String(batches).padStart(3, '0')}`;
    const batch: QueueBatch = {
      batch: id,
      output: path.join(outDir, `${id}.json`),
      items: group.map(({ problem, missing }) => {
        items++;
        slots += missing.length;
        const targets: Partial<Record<LanguageId, string>> = {};
        const signatures: Partial<Record<LanguageId, { entry: string; params: string; returns: string }>> =
          {};
        for (const language of missing) {
          targets[language] = template(problem, language);
          signatures[language] = signature(problem, language);
        }
        return {
          slug: problem.slug,
          title: problem.title,
          difficulty: problem.difficulty,
          functionName: problem.signature.functionName,
          params: problem.signature.params,
          returns: problem.signature.returns,
          description: excerpt(problem),
          examples: problem.examples.slice(0, 3),
          references: references(problem, missing),
          targets,
          signatures,
        };
      }),
    };
    writeFileSync(path.join(batchDir, `${id}.json`), `${JSON.stringify(batch, null, 1)}\n`);
    batches++;
  }
  console.log(
    `queued ${slots} solutions across ${items} problems in ${batches} batches -> ${path.relative(root, batchDir)}`,
  );
}

/** Reads one answer file: a slug-keyed map of language to source. */
function readAnswers(file: string): Record<string, Record<string, string>> {
  return JSON.parse(readFileSync(file, 'utf8')) as Record<string, Record<string, string>>;
}

/**
 * Folds the answers under `build/leetcode/solgen/out` into
 * `scripts/leetcode/solutions/`, one file per problem. `dir` reads a different
 * answer directory instead, for answers produced outside the queue.
 */
export function mergeSolutions(
  root: string,
  dir?: string,
  options: { force?: boolean } = {},
): void {
  const outDir = dir ? path.resolve(dir) : path.join(root, 'build', 'leetcode', 'solgen', 'out');
  const target = path.join(root, 'scripts', 'leetcode', 'solutions');
  mkdirSync(target, { recursive: true });
  const problems = new Map(readRawProblems(root).map((problem) => [problem.slug, problem]));
  const known = new Set<string>(TARGETS);
  let merged = 0;
  let rejected = 0;
  const unknown: string[] = [];
  const touched = new Set<string>();
  for (const file of readdirSync(outDir).filter((name) => name.endsWith('.json')).sort()) {
    for (const [slug, answers] of Object.entries(readAnswers(path.join(outDir, file)))) {
      const problem = problems.get(slug);
      if (!problem) {
        unknown.push(slug);
        continue;
      }
      const accepted: Record<string, string> = {};
      for (const [language, code] of Object.entries(answers)) {
        if (!known.has(language) || typeof code !== 'string' || !code.trim()) {
          rejected++;
          continue;
        }
        accepted[language] = code.trimEnd();
        merged++;
      }
      if (!Object.keys(accepted).length) continue;
      const destination = path.join(target, `${slug}.json`);
      const existing = existsSync(destination)
        ? (JSON.parse(readFileSync(destination, 'utf8')) as Record<string, string>)
        : {};
      // Only a language the file does not already carry is new work: the merge
      // keeps the existing answer when both are present, so a differing answer
      // changes nothing and must not send the problem back through verify. A
      // forced merge inverts that — it exists to replace an answer that does not
      // verify, so a differing answer is exactly the point.
      const changed = Object.keys(accepted).filter((language) =>
        options.force ? accepted[language] !== existing[language] : !(language in existing),
      );
      if (!changed.length) continue;
      touched.add(slug);
      const order = options.force ? { ...existing, ...accepted } : { ...accepted, ...existing };
      writeFileSync(destination, `${JSON.stringify(order, null, 1)}\n`);
    }
  }
  console.log(`merged ${merged} solutions, rejected ${rejected}`);
  // The round loop verifies only what changed; re-running the whole set every
  // round would cost hours for a handful of new translations.
  const touchedFile = path.join(root, 'build', 'leetcode', 'solgen', 'touched.json');
  mkdirSync(path.dirname(touchedFile), { recursive: true });
  writeFileSync(touchedFile, `${JSON.stringify([...touched].sort(), null, 1)}\n`);
  console.log(`${touched.size} problems touched`);
  if (unknown.length) console.log(`unknown slugs: ${[...new Set(unknown)].join(', ')}`);
}

/**
 * Removes the solutions that did not survive verification, so the next
 * generation round asks for exactly those again.
 *
 * A language counts as failed when its problem was verified but that language
 * is not among the verified ones. Problems that were never verified are left
 * alone: their absence from the file says nothing about the solution. The
 * answer files are pruned too, because the generator skips any language it
 * already finds there.
 */
export function pruneFailed(root: string, only?: Set<string>, slugs?: Set<string>): void {
  const verifiedFile = path.join(root, 'build', 'leetcode', 'verified.json');
  if (!existsSync(verifiedFile)) throw new Error('prune-failed needs a verified.json; run verify first');
  // Only the problems this round actually executed can be judged. Everything
  // else in the file simply has not been run yet, and treating that as failure
  // deletes good work: a round that verified two problems once pruned 2,309.
  const touchedFile = path.join(root, 'build', 'leetcode', 'solgen', 'touched.json');
  const scope =
    slugs ??
    new Set<string>(
      existsSync(touchedFile) ? (JSON.parse(readFileSync(touchedFile, 'utf8')) as string[]) : [],
    );
  const verified = JSON.parse(readFileSync(verifiedFile, 'utf8')) as {
    problems: Record<string, { languages: string[] }>;
  };
  const solutions = path.join(root, 'scripts', 'leetcode', 'solutions');
  const outDir = path.join(root, 'build', 'leetcode', 'solgen', 'out');
  const failed = new Map<string, Set<string>>();
  let pruned = 0;
  for (const file of existsSync(solutions) ? readdirSync(solutions).filter((n) => n.endsWith('.json')) : []) {
    const slug = path.basename(file, '.json');
    const entry = verified.problems[slug];
    if (!entry || !scope.has(slug)) continue;
    const passed = new Set(entry.languages);
    const answers = JSON.parse(readFileSync(path.join(solutions, file), 'utf8')) as Record<string, string>;
    const kept: Record<string, string> = {};
    for (const [language, code] of Object.entries(answers)) {
      if (passed.has(language)) {
        kept[language] = code;
        continue;
      }
      // A round that only targets some languages must not prune the rest: the
      // next round would never ask for them again, and they would be lost.
      if (only && !only.has(language)) {
        kept[language] = code;
        continue;
      }
      pruned++;
      failed.set(slug, (failed.get(slug) ?? new Set()).add(language));
    }
    if (!Object.keys(kept).length) rmSync(path.join(solutions, file));
    else if (Object.keys(kept).length !== Object.keys(answers).length) {
      writeFileSync(path.join(solutions, file), `${JSON.stringify(kept, null, 1)}\n`);
    }
  }
  for (const file of existsSync(outDir) ? readdirSync(outDir).filter((n) => n.endsWith('.json')) : []) {
    const full = path.join(outDir, file);
    const answers = JSON.parse(readFileSync(full, 'utf8')) as Record<string, Record<string, string>>;
    let touched = false;
    for (const [slug, languages] of failed) {
      for (const language of languages) {
        if (!answers[slug]?.[language]) continue;
        delete answers[slug][language];
        touched = true;
      }
    }
    if (touched) writeFileSync(full, `${JSON.stringify(answers, null, 1)}\n`);
  }
  console.log(`pruned ${pruned} unverified solutions across ${failed.size} problems`);
}

/**
 * Compiles the solutions in one answers file with the Docker shim, so a batch
 * can be checked before it is merged. Compilation only: a translation that
 * builds but computes the wrong answer is caught by `verify`, which runs it.
 */
export function checkSolutions(root: string, file: string, languages?: Set<string>): void {
  const parsed = readAnswers(file);
  // An answers file maps slug to language; a merged `solutions/<slug>.json`
  // maps language to source, and is named for its one problem.
  const answers = Object.values(parsed).some((value) => typeof value === 'string')
    ? { [path.basename(file, '.json')]: parsed as unknown as Record<string, string> }
    : parsed;
  const problems = new Map(readRawProblems(root).map((problem) => [problem.slug, problem]));
  const cases = JSON.parse(
    readFileSync(path.join(root, 'build/leetcode/cases.json'), 'utf8'),
  ) as CasesFile;
  const dir = path.join(root, 'build', 'leetcode', 'solgen', 'check');
  rmSync(dir, { recursive: true, force: true });
  const entries: { language: string; slug: string; dir: string; check: string }[] = [];
  for (const [slug, byLanguage] of Object.entries(answers)) {
    const raw = problems.get(slug);
    const testCases = cases.cases[slug];
    if (!raw || !testCases) {
      console.log(`skip ${slug}: ${raw ? 'no cases' : 'unknown problem'}`);
      continue;
    }
    const problem = problemFor(raw);
    for (const [language, code] of Object.entries(byLanguage)) {
      if (!CHECKS[language as LanguageId] || (languages && !languages.has(language))) continue;
      const target = path.join(dir, language, slug);
      mkdirSync(target, { recursive: true });
      writeProgram(target, language as LanguageId, problem, code, parsedCases(problem, textCases(testCases)));
      entries.push({ language, slug, dir: path.relative(dir, target), check: CHECKS[language as LanguageId].check });
    }
  }
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ entries }, null, 1));
  const result = spawnSync(
    'docker',
    ['run', '--rm', '-v', `${dir}:/fixtures:ro`, 'codebro-template-check'],
    { encoding: 'utf8' },
  );
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  const failures = output.split('\n').filter((line) => line.startsWith('FAIL '));
  console.log(`${entries.length - failures.length}/${entries.length} programs compiled`);
  if (failures.length) console.log(failures.join('\n'));
  if (failures.length) console.log(output.slice(output.lastIndexOf('===== ')));
}

/** Generated arguments in the string form `TestCase` stores. */
function textCases(cases: GeneratedCase[]): TestCase[] {
  return cases.map((testCase) => ({
    id: testCase.id,
    args: Object.fromEntries(
      Object.entries(testCase.args).map(([name, value]) => [name, JSON.stringify(value)]),
    ),
    expected: '',
  }));
}

/** Counts the slots still missing, for a progress read-out. */
export function coverage(root: string): { total: number; filled: number; byLanguage: Map<string, number> } {
  const problems = readRawProblems(root).filter((problem) => !problem.skip);
  const byLanguage = new Map<string, number>();
  let filled = 0;
  for (const language of TARGETS) byLanguage.set(language, 0);
  for (const problem of problems) {
    for (const language of TARGETS) {
      if (!problem.solutions[language]) byLanguage.set(language, (byLanguage.get(language) ?? 0) + 1);
      else filled++;
    }
  }
  return { total: problems.length * TARGETS.length, filled, byLanguage };
}
