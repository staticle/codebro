/**
 * CLI for the LeetCode ingestion pipeline.
 *
 * Stages run in order: `extract` reads doocs/leetcode, `adapt` prepares each
 * language's solution, `generate` builds candidate cases, `verify` runs them
 * through the Docker shim, and `ingest` writes the playground's problem JSON.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import type { LanguageId, Problem } from '../../src/types';
import { functionTemplate } from '../../src/engine/driver/templates';
import { driverSpecFor } from '../../src/engine/driver/types';
import path from 'node:path';
import { readCompanies, writeCompanies } from './companies';
import { buildGenSpec } from './constraints';
import { extractProblems, readRawProblems, reparseStatements, writeRawProblems } from './extract';
import { generateCases } from './generate';
import { ingestProblems } from './ingest';
import { applySolutions } from './overrides';
import { SOLUTION_LANGUAGES, type CasesFile, type RawProblem } from './model';
import { checkSolutions, coverage, deriveSolutions, mergeSolutions, pruneFailed, writeQueue } from './solgen';
import { openTranslationMemory } from './translation-db';
import { untranslatedStrings } from './translate';
import { verifyProblems } from './verify';

const ROOT = process.env.CODEBRO_ROOT ?? process.cwd();

interface Options {
  command: string;
  repo: string;
  ids?: Set<number>;
  limit?: number;
  jobs?: number;
  shards?: number;
  count?: number;
  rounds?: number;
  out?: string;
  cases?: number;
  caseBytes?: number;
  source?: string;
  companiesRepo?: string;
  slugs?: Set<string>;
  languages?: Set<string>;
  forceLanguages?: Set<string>;
  force?: boolean;
  merge?: boolean;
  reuseCases?: boolean;
  noDispute?: boolean;
  strictCjk?: boolean;
  file?: string;
  dir?: string;
  queue?: string;
}

/** One source string and its English translation. */
interface TranslationEntry {
  source: string;
  translation: string;
}

/** Parses `--name value` flags. */
function parseOptions(argv: string[]): Options {
  const options: Options = { command: argv[0] ?? 'help', repo: '/tmp/leetcode' };
  for (let index = 1; index < argv.length; index++) {
    const flag = argv[index];
    const value = argv[index + 1];
    if (flag === '--repo') options.repo = value;
    else if (flag === '--ids') options.ids = new Set(value.split(',').map(Number));
    else if (flag === '--slugs') options.slugs = new Set(value.split(','));
    else if (flag === '--languages') options.languages = new Set(value.split(','));
    else if (flag === '--force-languages') options.forceLanguages = new Set(value.split(','));
    else if (flag === '--force') options.force = true;
    else if (flag === '--limit') options.limit = Number(value);
    else if (flag === '--jobs') options.jobs = Number(value);
    else if (flag === '--shards') options.shards = Number(value);
    else if (flag === '--count') options.count = Number(value);
    else if (flag === '--rounds') options.rounds = Number(value);
    else if (flag === '--out') options.out = value;
    else if (flag === '--merge') options.merge = true;
    else if (flag === '--reuse-cases') options.reuseCases = true;
    else if (flag === '--no-dispute') options.noDispute = true;
    else if (flag === '--cases') options.cases = Number(value);
    else if (flag === '--case-bytes') options.caseBytes = Number(value);
    else if (flag === '--source') options.source = value;
    else if (flag === '--companies-repo') options.companiesRepo = value;
    else if (flag === '--strict-cjk') options.strictCjk = true;
    else if (flag === '--file') options.file = value;
    else if (flag === '--dir') options.dir = value;
    else if (flag === '--queue') options.queue = value;
  }
  return options;
}

/** Counts problems by skip reason. */
function skipSummary(problems: RawProblem[]): string {
  const reasons = new Map<string, number>();
  for (const problem of problems) {
    if (!problem.skip) continue;
    reasons.set(problem.skip, (reasons.get(problem.skip) ?? 0) + 1);
  }
  return Array.from(reasons)
    .sort((left, right) => right[1] - left[1])
    .map(([reason, count]) => `  ${count.toString().padStart(5)}  ${reason}`)
    .join('\n');
}

/** Prints a summary of the raw problem set. */
function report(problems: RawProblem[]): void {
  const runnable = problems.filter((problem) => !problem.skip);
  const withSolutions = runnable.filter((problem) => Object.keys(problem.solutions).length > 0);
  const withExamples = runnable.filter((problem) => problem.examples.length > 0);
  const withConstraints = runnable.filter((problem) => problem.constraints.length > 0);
  console.log(`problems:           ${problems.length}`);
  console.log(`runnable:           ${runnable.length}`);
  console.log(`  with solutions:   ${withSolutions.length}`);
  console.log(`  with examples:    ${withExamples.length}`);
  console.log(`  with constraints: ${withConstraints.length}`);
  const bySource = new Map<string, number>();
  for (const problem of problems) {
    bySource.set(problem.source, (bySource.get(problem.source) ?? 0) + 1);
  }
  console.log('by source:');
  console.log(
    Array.from(bySource)
      .sort((left, right) => right[1] - left[1])
      .map(([source, count]) => `  ${count.toString().padStart(5)}  ${source}`)
      .join('\n'),
  );
  console.log('skipped:');
  console.log(skipSummary(problems));
}

function extract(options: Options): void {
  const problems = extractProblems(options.repo, options.ids);
  const file = writeRawProblems(ROOT, problems);
  console.log(`wrote ${problems.length} problems to ${path.relative(ROOT, file)}`);
  // The derived and staged solutions are the part of the set doocs does not
  // carry, so an extract that did not replay them would silently drop them.
  deriveSolutions(ROOT);
  applySolutions(ROOT);
  report(readRawProblems(ROOT));
}

/** Generates candidate cases for every runnable problem. */
function generate(options: Options): void {
  const problems = readRawProblems(ROOT);
  const selected = problems.filter(
    (problem) =>
      !problem.skip &&
      (!options.ids || options.ids.has(problem.id)) &&
      (!options.slugs || options.slugs.has(problem.slug)) &&
      (!options.source || problem.source === options.source) &&
      Object.keys(problem.solutions).length > 0,
  );
  const limited = options.limit ? selected.slice(0, options.limit) : selected;
  const count = options.count ?? 200;
  const cases: CasesFile['cases'] = options.merge ? readCases(ROOT).cases : {};
  let total = 0;
  for (const problem of limited) {
    const spec = buildGenSpec(problem.signature, problem.constraints, problem.description);
    const generated = generateCases(problem, spec, count, 1);
    cases[problem.slug] = generated;
    total += generated.length;
  }
  const out = path.join(ROOT, 'build/leetcode/cases.json');
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify({ cases }, null, 1)}\n`);
  console.log(`generated ${total} cases for ${limited.length} problems -> ${path.relative(ROOT, out)}`);
  if (limited.length) console.log(`average ${(total / limited.length).toFixed(1)} cases per problem`);
}

/**
 * Prints the distinct strings that still need a translation, with the field each
 * one appears in, as JSON so a batch can be filled in and imported.
 */
function untranslated(options: Options): void {
  const memory = openTranslationMemory(ROOT);
  const pending = new Map<string, string>();
  for (const problem of readRawProblems(ROOT)) {
    if (options.source && problem.source !== options.source) continue;
    if (options.slugs && !options.slugs.has(problem.slug)) continue;
    for (const { field, text } of untranslatedStrings(problem, memory.lookup)) {
      if (!pending.has(text)) pending.set(text, field);
    }
  }
  const entries = Array.from(pending, ([text, field]) => ({ field, text }));
  const shown = options.limit ? entries.slice(0, options.limit) : entries;
  console.log(JSON.stringify(shown, null, 1));
  console.error(`untranslated strings: ${entries.length}, showing ${shown.length}`);
  memory.close();
}

/**
 * Imports translations into the memory. With `--queue`, the file is an array of
 * translations in the same order as the queue it was written against, so the
 * source strings never have to be retyped; without it, the file maps each source
 * string to its translation.
 */
function translate(options: Options): void {
  if (!options.file) throw new Error('translate needs --file');
  const parsed = JSON.parse(readFileSync(options.file, 'utf8')) as
    | Record<string, string>
    | string[];
  const entries = Array.isArray(parsed)
    ? pairQueue(options.queue, parsed)
    : Object.entries(parsed).map(([source, translation]) => ({ source, translation }));
  const memory = openTranslationMemory(ROOT);
  const written = memory.put(entries);
  console.log(`wrote ${written} translations, ${memory.count()} in memory`);
  memory.close();
}

/** Pairs a queue dump with an equal-length array of translations. */
function pairQueue(queueFile: string | undefined, translations: string[]): TranslationEntry[] {
  if (!queueFile) throw new Error('an array of translations needs --queue');
  const queue = JSON.parse(readFileSync(queueFile, 'utf8')) as { field: string; text: string }[];
  if (queue.length !== translations.length) {
    throw new Error(`queue has ${queue.length} strings, file has ${translations.length} translations`);
  }
  return queue.map((entry, index) => ({ source: entry.text, translation: translations[index] }));
}

/** Reads the generated cases. */
function readCases(root: string): CasesFile {
  return JSON.parse(readFileSync(path.join(root, 'build/leetcode/cases.json'), 'utf8')) as CasesFile;
}

/** The languages the shipped JSON for one problem already carries. */
function shippedLanguages(root: string, slug: string): Set<string> {
  const file = path.join(root, 'problems/leetcode', `${slug}.json`);
  if (!existsSync(file)) return new Set();
  const problem = JSON.parse(readFileSync(file, 'utf8')) as {
    languages?: Record<string, unknown>;
  };
  return new Set(Object.keys(problem.languages ?? {}));
}

/**
 * Prints the problems that still need a solution shipped for the requested
 * languages: the doocs set has a solution and the playground does not carry it
 * yet. A run restarts from this list, so a retry only redoes what is missing.
 */
function targets(options: Options): void {
  const problems = readRawProblems(ROOT);
  const languages =
    options.languages ??
    new Set(problems.flatMap((problem) => Object.keys(problem.solutions)) as LanguageId[]);
  const slugs = problems
    .filter((problem) => !problem.skip)
    .filter((problem) => {
      const available = Array.from(languages).filter(
        (language) => problem.solutions[language as LanguageId],
      );
      if (!available.length) return false;
      const shipped = shippedLanguages(ROOT, problem.slug);
      return available.some((language) => !shipped.has(language));
    })
    .map((problem) => problem.slug);
  console.log(slugs.join(','));
}

async function main(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  switch (options.command) {
    case 'extract':
      extract(options);
      break;
    case 'reparse':
      reparseStatements(ROOT);
      break;
    case 'solutions':
      applySolutions(ROOT);
      break;
    case 'derive':
      deriveSolutions(ROOT);
      break;
    case 'queue':
      writeQueue(ROOT, {
        problems: options.limit,
        languages: options.count,
        slugs: options.slugs,
        force: options.forceLanguages,
      });
      break;
    case 'merge-solutions':
      mergeSolutions(ROOT, options.dir, { force: options.force });
      break;
    case 'prune-failed':
      pruneFailed(ROOT, options.languages, options.slugs);
      break;
    case 'check-solutions':
      if (!options.file) throw new Error('check-solutions needs --file');
      checkSolutions(ROOT, options.file, options.slugs);
      break;
    case 'coverage': {
      const { total, filled, byLanguage } = coverage(ROOT);
      console.log(`${filled}/${total} slots filled (${((filled / total) * 100).toFixed(1)}%)`);
      for (const [language, missing] of byLanguage) {
        console.log(`  ${language.padEnd(11)} missing ${missing}`);
      }
      break;
    }
    case 'generate':
      generate(options);
      break;
    case 'targets':
      targets(options);
      break;
    case 'verify':
      await verifyProblems(ROOT, {
        jobs: options.jobs ?? availableParallelism(),
        shards: options.shards,
        rounds: options.rounds ?? 3,
        ids: options.ids,
        slugs: options.slugs,
        source: options.source,
        merge: options.merge,
        languages: options.languages,
        reuseCases: options.reuseCases,
        noDispute: options.noDispute,
        capCases: options.cases,
      });
      break;
    case 'companies': {
      const repo = options.companiesRepo ?? '/tmp/leetcode-company-wise-problems';
      const companies = readCompanies(repo);
      const file = writeCompanies(ROOT, companies);
      const pairs = Array.from(companies.values()).reduce((sum, list) => sum + list.length, 0);
      console.log(
        `mapped ${companies.size} problems to ${pairs} company pairs -> ${path.relative(ROOT, file)}`,
      );
      break;
    }
    case 'ingest':
      ingestProblems(ROOT, {
        limit: options.limit,
        out: options.out,
        cases: options.cases,
        caseBytes: options.caseBytes,
        strictCjk: options.strictCjk,
        merge: options.merge,
        slugs: options.slugs,
      });
      break;
    case 'report':
      report(readRawProblems(ROOT));
      break;
    case 'untranslated':
      untranslated(options);
      break;
    case 'translate':
      translate(options);
      break;
    case 'templates': {
      const slug = options.slugs ? Array.from(options.slugs)[0] : undefined;
      const raw = readRawProblems(ROOT).find((problem) => problem.slug === slug);
      if (!raw) {
        console.log(`no problem ${slug ?? ''}`);
        break;
      }
      const problem = {
        id: raw.id,
        slug: raw.slug,
        title: raw.title,
        difficulty: raw.difficulty,
        description: '',
        examples: [],
        functionName: raw.signature.functionName,
        params: raw.signature.params,
        returns: raw.signature.returns,
        testCases: [],
      } satisfies Problem;
      const spec = driverSpecFor(problem);
      for (const language of SOLUTION_LANGUAGES) {
        console.log(`--- ${language}\n${functionTemplate(language, spec)}`);
      }
      break;
    }
    case 'spec': {
      const problems = readRawProblems(ROOT).filter((problem) => options.slugs?.has(problem.slug));
      for (const problem of problems) {
        console.log(problem.slug, JSON.stringify(buildGenSpec(problem.signature, problem.constraints, problem.description), null, 1));
      }
      break;
    }
    default:
      console.log(
        'usage: node scripts/leetcode.mjs <extract|reparse|companies|generate|targets|verify|ingest|report|solutions|derive|queue|merge-solutions|prune-failed|coverage> [--repo DIR] [--companies-repo DIR] [--ids 1,2] [--slugs a,b] [--languages go,rust] [--limit N] [--count N] [--jobs N] [--shards N] [--source SET] [--merge]',
      );
      process.exitCode = options.command === 'help' ? 0 : 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
