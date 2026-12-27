/**
 * Verifies shipped problems in the Docker shim and records the result.
 *
 * Every embedded language solution runs against its problem's test cases with
 * the same harness the browser worker builds. A problem/language pair already
 * listed in `problems/verified.json` is skipped unless `--all` is passed, so a
 * run spends its time on unverified solutions only. Failed programs are retried
 * before they are reported, and `--update` writes the passing pairs back to the
 * record and the per-language table in `problems/README.md`.
 *
 *   npm run verify:problems
 *   npm run verify:problems -- --update
 *   npm run verify:problems -- --all --languages go,rust --shards 4
 *   npm run verify:problems -- --since origin/main --update
 */
import { spawnSync } from 'node:child_process';
import {
  appendFileSync,
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import type { LanguageId, Problem, TestCase } from '../src/types';
import { balanceWork } from './balance';
import { openFixtureRoot, runShard, writeManifest } from './docker-shard';
import {
  actualMatches,
  LANGUAGE_WEIGHT,
  parseResults,
  RUN_COMMANDS,
  timeoutFor,
  type Outcome,
} from './harness-run';
import { CHECKS, parsedCases, writeProgramSafe } from './programs';

const ROOT = process.env.CODEBRO_ROOT ?? process.cwd();
const IMAGE = 'codebro-template-check';
/** Scratch space for generated programs and shard results (gitignored). */
const WORK = path.join(ROOT, 'build/verify-problems');
const TABLE_START = '<!-- verified:start -->';
const TABLE_END = '<!-- verified:end -->';

/** The committed verification record. */
interface VerifiedRecord {
  version: number;
  /** Solutions the source set offers per language; the table's denominator. */
  solutions?: Partial<Record<LanguageId, number>>;
  /** Verified language ids per problem slug. */
  problems: Record<string, LanguageId[]>;
}

/** One language solution to run. */
interface Fixture {
  language: LanguageId;
  slug: string;
  problem: Problem;
  code: string;
  cases: TestCase[];
  /** The problem file the solution came from, for `--prune-failed`. */
  file: string;
}

/** What one fixture's program reported. */
interface FixtureResult {
  outcomes: Map<string, Outcome>;
  stderr: string;
  exitCode: number;
}

/** A fixture's final verdict after retries. */
interface OutcomeRecord {
  result?: FixtureResult;
  reasons: string[];
}

/** Options parsed from the command line. */
interface Options {
  paths: string[];
  since?: string;
  languages?: Set<LanguageId>;
  slugs?: Set<string>;
  shards: number;
  /** Zero-based shard to run; undefined runs every shard. */
  shard?: number;
  jobs: number;
  retries: number;
  all: boolean;
  update: boolean;
  build: boolean;
  /** Prints the languages with work in this scope and exits. */
  listLanguages: boolean;
  /** Unions the positional record files into `--record` and exits. */
  mergeRecords: boolean;
  /** Leaves the README table alone during `--update`. */
  noTable: boolean;
  /** Removes a failed language from its problem file during `--update`. */
  pruneFailed: boolean;
  memory: string;
  record: string;
  table: string;
}

/* ------------------------------ options ------------------------------ */

/** Flags that carry no value. */
const BOOLEAN_FLAGS = new Set([
  '--all',
  '--update',
  '--no-build',
  '--list-languages',
  '--merge-records',
  '--no-table',
  '--prune-failed',
]);

/** Flags that take a value, applied to the options. */
function parseValueFlag(options: Options, flag: string, value: string): void {
  switch (flag) {
    case '--since':
      options.since = value;
      break;
    case '--languages':
      options.languages = new Set(value.split(',').filter(Boolean) as LanguageId[]);
      break;
    case '--slugs':
      options.slugs = new Set(value.split(',').filter(Boolean));
      break;
    case '--shards':
      options.shards = Number(value);
      break;
    case '--shard': {
      const [indexText, countText] = value.split('/');
      options.shard = Number(indexText) - 1;
      options.shards = Number(countText);
      break;
    }
    case '--jobs':
      options.jobs = Number(value);
      break;
    case '--retries':
      options.retries = Number(value);
      break;
    case '--memory':
      options.memory = value;
      break;
    case '--record':
      options.record = path.resolve(ROOT, value);
      break;
    case '--table':
      options.table = path.resolve(ROOT, value);
      break;
    default:
      throw new Error(`unknown option ${flag}`);
  }
}

/** Flags without a value. */
function parseFlag(options: Options, flag: string): void {
  switch (flag) {
    case '--all':
      options.all = true;
      break;
    case '--update':
      options.update = true;
      break;
    case '--no-build':
      options.build = false;
      break;
    case '--list-languages':
      options.listLanguages = true;
      break;
    case '--merge-records':
      options.mergeRecords = true;
      break;
    case '--no-table':
      options.noTable = true;
      break;
    case '--prune-failed':
      options.pruneFailed = true;
      break;
    default:
      throw new Error(`unknown option ${flag}`);
  }
}

/** Rejects a combination the run cannot honour. */
function validateOptions(options: Options): void {
  if (!Number.isInteger(options.shards) || options.shards < 1) {
    throw new Error('--shards needs a positive integer');
  }
  if (options.shard !== undefined && (options.shard < 0 || options.shard >= options.shards)) {
    throw new Error(`--shard needs 1/${options.shards} through ${options.shards}/${options.shards}`);
  }
  // A sharded --update writes this shard's passes folded into the starting
  // record; the shards are disjoint, so merging the written records recovers
  // the whole run (the CI matrix does exactly that).
}

/** Parses `--name value` flags and positional problem paths. */
function parseOptions(argv: string[]): Options {
  const options: Options = {
    paths: [],
    shards: Math.max(1, Math.min(4, availableParallelism())),
    jobs: availableParallelism(),
    retries: 2,
    all: false,
    update: false,
    build: true,
    listLanguages: false,
    mergeRecords: false,
    noTable: false,
    pruneFailed: false,
    memory: process.env.VERIFY_MEMORY ?? '8g',
    record: path.join(ROOT, 'problems/verified.json'),
    table: path.join(ROOT, 'problems/README.md'),
  };
  for (let index = 0; index < argv.length; index++) {
    const flag = argv[index];
    if (!flag.startsWith('--')) {
      options.paths.push(flag);
      continue;
    }
    if (BOOLEAN_FLAGS.has(flag)) {
      parseFlag(options, flag);
    } else {
      parseValueFlag(options, flag, argv[++index]);
    }
  }
  validateOptions(options);
  return options;
}

/* ------------------------------- record ------------------------------ */

/** Reads the committed record; a missing file starts an empty one. */
function readRecord(file: string): VerifiedRecord {
  if (!existsSync(file)) return { version: 1, problems: {} };
  const data = JSON.parse(readFileSync(file, 'utf8')) as Partial<VerifiedRecord>;
  return { version: data.version ?? 1, solutions: data.solutions, problems: data.problems ?? {} };
}

/**
 * Serializes the record one problem per line, sorted, so a verification that
 * adds a language is a one-line diff instead of a re-indented block.
 */
function serializeRecord(record: VerifiedRecord): string {
  const fields = [`  "version": ${record.version}`];
  if (record.solutions) {
    const solutions = Object.entries(record.solutions)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([language, count]) => `${JSON.stringify(language)}:${count}`)
      .join(',');
    fields.push(`  "solutions": {${solutions}}`);
  }
  const entries = Object.entries(record.problems).sort(([left], [right]) =>
    left.localeCompare(right),
  );
  const problems = entries.length
    ? `"problems": {\n${entries
        .map(([slug, languages]) => `    ${JSON.stringify(slug)}: ${JSON.stringify(languages)}`)
        .join(',\n')}\n  }`
    : '"problems": {}';
  return `{\n${fields.join(',\n')},\n  ${problems}\n}\n`;
}

/** Writes the record when its content changed. */
function writeRecord(file: string, record: VerifiedRecord): void {
  const text = serializeRecord(record);
  if (existsSync(file) && readFileSync(file, 'utf8') === text) return;
  writeFileSync(file, text);
}

/** Unions per-language records into one, keeping the largest solution count. */
function mergeRecords(record: VerifiedRecord, files: string[]): VerifiedRecord {
  const problems = new Map(
    Object.entries(record.problems).map(([slug, languages]) => [slug, new Set(languages)]),
  );
  const solutions = new Map(Object.entries(record.solutions ?? {}) as [LanguageId, number][]);
  for (const file of files) {
    const partial = readRecord(file);
    for (const [slug, languages] of Object.entries(partial.problems)) {
      const set = problems.get(slug) ?? new Set<LanguageId>();
      for (const language of languages) set.add(language);
      problems.set(slug, set);
    }
    for (const [language, count] of Object.entries(partial.solutions ?? {}) as [LanguageId, number][]) {
      solutions.set(language, Math.max(solutions.get(language) ?? 0, count));
    }
  }
  return {
    version: record.version,
    solutions: solutions.size
      ? Object.fromEntries(Array.from(solutions).sort(([left], [right]) => left.localeCompare(right)))
      : undefined,
    problems: Object.fromEntries(
      Array.from(problems)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([slug, languages]) => [slug, Array.from(languages).sort()]),
    ),
  };
}

/** `3349/3992` style percentage; an empty denominator reads as complete. */
function percent(part: number, whole: number): string {
  return `${whole ? ((part / whole) * 100).toFixed(1) : '100.0'}%`;
}

/** Renders the per-language summary table. */
function renderTable(
  problems: Record<string, LanguageId[]>,
  solutions: Map<LanguageId, number>,
): string {
  const verified = new Map<LanguageId, number>();
  for (const languages of Object.values(problems)) {
    for (const language of languages) verified.set(language, (verified.get(language) ?? 0) + 1);
  }
  const rows = Array.from(new Set([...verified.keys(), ...solutions.keys()]))
    .map((language) => {
      const passed = verified.get(language) ?? 0;
      // A problem removed from the set leaves its record behind; compare
      // against the larger side so the percentage stays at most 100%.
      return { language, passed, available: Math.max(solutions.get(language) ?? 0, passed) };
    })
    .sort(
      (left, right) =>
        right.available - left.available || left.language.localeCompare(right.language),
    )
    .map(
      (row) =>
        `| ${row.language} | ${row.passed} | ${row.available} | ${percent(row.passed, row.available)} |`,
    );
  const totalPassed = Array.from(verified.values()).reduce((sum, count) => sum + count, 0);
  const totalAvailable = Array.from(solutions.values()).reduce((sum, count) => sum + count, 0);
  return [
    '| Language | Verified | Available | Percentage |',
    '| --- | --- | --- | --- |',
    ...rows,
    `| **all** | **${totalPassed}** | **${totalAvailable}** | **${percent(totalPassed, totalAvailable)}** |`,
  ].join('\n');
}

/** Rewrites the table between the markers in the target file. */
function updateTable(
  file: string,
  problems: Record<string, LanguageId[]>,
  solutions: Map<LanguageId, number>,
): void {
  const text = readFileSync(file, 'utf8');
  const start = text.indexOf(TABLE_START);
  const end = text.indexOf(TABLE_END);
  if (start < 0 || end < start) {
    throw new Error(`${path.relative(ROOT, file)} needs ${TABLE_START} and ${TABLE_END}`);
  }
  const next = `${text.slice(0, start + TABLE_START.length)}\n${renderTable(problems, solutions)}\n${text.slice(end)}`;
  if (next !== text) writeFileSync(file, next);
}

/* ----------------------------- problem set --------------------------- */

/** Every JSON file under the given paths, skipping the record itself. */
function jsonFiles(entries: string[], skip: string[]): string[] {
  const files = new Set<string>();
  const skipped = new Set(skip.map((file) => path.resolve(file)));
  const visit = (target: string): void => {
    const resolved = path.resolve(target);
    if (skipped.has(resolved)) return;
    const stat = statSync(resolved);
    if (stat.isDirectory()) {
      for (const name of readdirSync(resolved)) visit(path.join(resolved, name));
    } else if (resolved.endsWith('.json')) {
      files.add(resolved);
    }
  };
  for (const entry of entries) visit(entry);
  return Array.from(files).sort();
}

/** The problem files changed since a revision, or undefined when it is unknown. */
function changedFiles(rev: string): Set<string> | undefined {
  const known = spawnSync('git', ['cat-file', '-e', `${rev}^{commit}`], {
    cwd: ROOT,
    stdio: 'ignore',
  });
  if (known.status !== 0) {
    console.warn(`--since ${rev}: unknown revision, checking every unverified solution`);
    return undefined;
  }
  const result = spawnSync(
    'git',
    ['diff', '--name-only', '--diff-filter=ACMR', rev, '--', 'problems'],
    { cwd: ROOT, encoding: 'utf8' },
  );
  if (result.status !== 0) throw new Error(`git diff ${rev} failed: ${result.stderr.trim()}`);
  return new Set(
    result.stdout
      .split('\n')
      .filter(Boolean)
      .map((file) => path.resolve(ROOT, file)),
  );
}

/** The problems in one file: a problem, an array, or `{ problems }`. */
function readProblems(file: string): Problem[] {
  const data = JSON.parse(readFileSync(file, 'utf8')) as
    | Problem
    | Problem[]
    | { problems?: Problem[] };
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object' && Array.isArray((data as { problems?: Problem[] }).problems)) {
    return (data as { problems: Problem[] }).problems;
  }
  return [data as Problem];
}

/** Solutions the shipped problem set carries per language; the fallback denominator. */
function shippedTotals(record: string): Map<LanguageId, number> {
  const totals = new Map<LanguageId, number>();
  for (const file of jsonFiles([path.join(ROOT, 'problems')], [record])) {
    for (const problem of readProblems(file)) {
      for (const language of Object.keys(problem.languages ?? {})) {
        totals.set(language as LanguageId, (totals.get(language as LanguageId) ?? 0) + 1);
      }
    }
  }
  return totals;
}

/** Solutions the doocs source set offers per language, from raw.json when present. */
function sourceTotals(): Map<LanguageId, number> | undefined {
  const file = path.join(ROOT, 'build/leetcode/raw.json');
  if (!existsSync(file)) return undefined;
  const raws = JSON.parse(readFileSync(file, 'utf8')) as { solutions?: Record<string, unknown> }[];
  const totals = new Map<LanguageId, number>();
  for (const raw of raws) {
    for (const language of Object.keys(raw.solutions ?? {})) {
      totals.set(language as LanguageId, (totals.get(language as LanguageId) ?? 0) + 1);
    }
  }
  return totals;
}

/** True when the shim can build and run this language. */
function runnable(language: LanguageId): boolean {
  return Boolean(RUN_COMMANDS[language]) && Boolean(CHECKS[language]);
}

/** The fixtures one problem carries: each embedded solution the shim can run. */
function fixturesFor(problem: Problem, languages: Set<LanguageId> | undefined, file: string): Fixture[] {
  const cases = problem.testCases ?? [];
  if (!problem.slug || !cases.length) return [];
  const fixtures: Fixture[] = [];
  for (const [id, assets] of Object.entries(problem.languages ?? {})) {
    const language = id as LanguageId;
    if (languages && !languages.has(language)) continue;
    if (!assets?.solution || !runnable(language)) continue;
    fixtures.push({ language, slug: problem.slug, problem, code: assets.solution, cases, file });
  }
  return fixtures;
}

function fixtureKey(fixture: Fixture): string {
  return `${fixture.language}:${fixture.slug}`;
}

/** Whether a fixture is in scope for this run. */
function inScope(fixture: Fixture, options: Options, recorded: Map<string, Set<LanguageId>>): boolean {
  if (options.slugs && !options.slugs.has(fixture.slug)) return false;
  if (!options.all && recorded.get(fixture.slug)?.has(fixture.language)) return false;
  return true;
}

/** The programs a run should execute, honouring the scope filters. */
function selectFixtures(options: Options, recorded: Map<string, Set<LanguageId>>): Fixture[] {
  const changed = options.since ? changedFiles(options.since) : undefined;
  const roots = options.paths.length ? options.paths : [path.join(ROOT, 'problems')];
  const files = jsonFiles(roots, [options.record]).filter((file) => !changed || changed.has(file));
  const fixtures = new Map<string, Fixture>();
  for (const file of files) {
    for (const problem of readProblems(file)) {
      for (const fixture of fixturesFor(problem, options.languages, file)) {
        if (inScope(fixture, options, recorded)) fixtures.set(fixtureKey(fixture), fixture);
      }
    }
  }
  return Array.from(fixtures.values());
}

/** Prints the runnable languages with work in this scope, as a JSON matrix. */
function listLanguages(options: Options, recorded: Map<string, Set<LanguageId>>): void {
  const languages = new Set(selectFixtures(options, recorded).map((fixture) => fixture.language));
  const list = Array.from(languages).sort();
  console.log(JSON.stringify(list.length ? list : ['none']));
}

/* ------------------------------- running ----------------------------- */

/** Writes a shard's programs and manifest; returns the ones that could not build. */
function writeFixtures(root: string, fixtures: Fixture[]): Map<string, string> {
  const { entries, errors } = openFixtureRoot(root);
  for (const fixture of fixtures) {
    const dir = path.join(root, fixture.language, fixture.slug);
    const error = writeProgramSafe(
      dir,
      fixture.language,
      fixture.problem,
      fixture.code,
      parsedCases(fixture.problem, fixture.cases),
    );
    if (error) {
      errors.set(fixtureKey(fixture), error);
      continue;
    }
    entries.push({
      language: fixture.language,
      slug: fixture.slug,
      dir: path.relative(root, dir),
      check: CHECKS[fixture.language].check,
      command: RUN_COMMANDS[fixture.language],
      timeout: timeoutFor(fixture.language, fixture.cases.length),
    });
  }
  writeManifest(root, entries);
  return errors;
}

/** Builds the harness image when it is missing and building is allowed. */
function ensureImage(build: boolean): void {
  if (spawnSync('docker', ['image', 'inspect', IMAGE], { stdio: 'ignore' }).status === 0) return;
  if (!build) throw new Error(`Docker image ${IMAGE} is missing; run npm run test:templates once`);
  console.log(`building ${IMAGE}...`);
  const result = spawnSync('docker', ['build', '-t', IMAGE, path.join(ROOT, 'docker')], {
    stdio: 'inherit',
  });
  if (result.status !== 0) throw new Error(`docker build failed (${result.status})`);
}

/** Reads one fixture's result file. */
function readResult(results: string, fixture: Fixture): FixtureResult {
  const file = path.join(results, fixture.language, `${fixture.slug}.json`);
  if (!existsSync(file)) return { outcomes: new Map(), stderr: 'no result file', exitCode: -1 };
  const payload = JSON.parse(readFileSync(file, 'utf8')) as {
    stdout: string;
    stderr: string;
    exitCode: number;
    timedOut: boolean;
  };
  return {
    outcomes: parseResults(fixture.language, payload.stdout),
    stderr: payload.timedOut ? `timed out\n${payload.stderr}` : payload.stderr,
    exitCode: payload.exitCode,
  };
}

/** Runs a shard, retrying once; returns the error when both attempts fail. */
async function runShardWithRetry(shard: Parameters<typeof runShard>[0]): Promise<string | undefined> {
  try {
    await runShard(shard);
    return undefined;
  } catch (first) {
    console.error(`  ${shard.label} failed (${String(first)}); retrying`);
    try {
      await runShard(shard);
      return undefined;
    } catch (second) {
      return String(second);
    }
  }
}

/**
 * Runs one attempt of a fixture set across shards and returns each fixture's
 * merged result. A shard that fails twice leaves its fixtures without a result
 * so the caller's retry pass picks them up.
 */
async function runAttempt(
  fixtures: Fixture[],
  shards: number,
  jobs: number,
  memory: string,
  label: string,
): Promise<Map<string, FixtureResult>> {
  const results = new Map<string, FixtureResult>();
  if (!fixtures.length) return results;
  const buckets = balanceWork(
    fixtures,
    Math.max(1, Math.min(shards, fixtures.length)),
    (fixture) => LANGUAGE_WEIGHT[fixture.language] ?? 1,
  );
  const perShard = Math.max(1, Math.floor(jobs / buckets.length));
  const root = path.join(WORK, label);
  const errors = new Map<string, string>();
  const runs = buckets.map((bucket, index) => ({
    bucket,
    index,
    fixtures: path.join(root, `shard-${index}`, 'fixtures'),
    results: path.join(root, `shard-${index}`, 'results'),
  }));
  await Promise.all(
    runs.map(async (run) => {
      try {
        for (const [key, message] of writeFixtures(run.fixtures, run.bucket)) errors.set(key, message);
      } catch (error) {
        for (const fixture of run.bucket) errors.set(fixtureKey(fixture), String(error));
        return;
      }
      if (!run.bucket.length) return;
      const error = await runShardWithRetry({
        name: `codebro-verify-problems-${process.pid}-${run.index}`,
        label: `shard ${run.index}`,
        fixtures: run.fixtures,
        results: run.results,
        runner: path.join(ROOT, 'docker/run.py'),
        jobs: perShard,
        memory,
      });
      if (error) for (const fixture of run.bucket) errors.set(fixtureKey(fixture), error);
    }),
  );
  for (const run of runs) {
    for (const fixture of run.bucket) {
      const error = errors.get(fixtureKey(fixture));
      results.set(
        fixtureKey(fixture),
        error
          ? { outcomes: new Map(), stderr: error, exitCode: -1 }
          : readResult(run.results, fixture),
      );
    }
  }
  return results;
}

/** Runs the fixtures, retrying the failures that may be transient. */
async function verify(
  fixtures: Fixture[],
  options: Options,
): Promise<Map<string, OutcomeRecord>> {
  const buckets = balanceWork(fixtures, options.shards, (fixture) => LANGUAGE_WEIGHT[fixture.language] ?? 1);
  const first = options.shard === undefined ? fixtures : buckets[options.shard];
  const shards = options.shard === undefined ? options.shards : 1;
  const outcomes = new Map<string, OutcomeRecord>();
  let pending = first;
  if (pending.length) ensureImage(options.build);
  for (let attempt = 0; attempt <= options.retries && pending.length; attempt++) {
    if (attempt > 0) console.log(`retry ${attempt}/${options.retries}: ${pending.length} programs`);
    const results = await runAttempt(pending, shards, options.jobs, options.memory, `attempt-${attempt}`);
    for (const fixture of pending) {
      const result = results.get(fixtureKey(fixture));
      outcomes.set(fixtureKey(fixture), { result, reasons: evaluate(fixture, result) });
    }
    pending = pending.filter((fixture) => retryable(outcomes.get(fixtureKey(fixture))?.reasons ?? []));
  }
  return outcomes;
}

/* ------------------------------ reporting ---------------------------- */

/** One line of harness/compiler text. */
function oneLine(text: string): string {
  return text.trim().split('\n').slice(-3).join(' ').slice(0, 300);
}

/** A value shown in a mismatch report. */
function short(text: string): string {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > 80 ? `${line.slice(0, 77)}...` : line;
}

/** A case that did not pass. */
interface CaseFailure {
  kind: 'missing' | 'error' | 'mismatch';
  text: string;
}

/** Classifies one case; undefined when the harness's answer matches. */
function checkCase(testCase: TestCase, outcome: Outcome | undefined): CaseFailure | undefined {
  if (!outcome) return { kind: 'missing', text: testCase.id };
  if (!outcome.ok) return { kind: 'error', text: `${testCase.id}: ${short(outcome.error ?? 'error')}` };
  if (actualMatches(outcome.actual ?? '', testCase.expected)) return undefined;
  return {
    kind: 'mismatch',
    text: `${testCase.id}: expected ${short(testCase.expected)}, got ${short(outcome.actual ?? '')}`,
  };
}

/** A one-line reason for a group of failures, or undefined when there are none. */
function summarize(kind: string, items: string[], limit = 2): string | undefined {
  if (!items.length) return undefined;
  return `${items.length} ${kind} (${items.slice(0, limit).join('; ')}${items.length > limit ? '; ...' : ''})`;
}

/** Why a fixture failed; empty when every case passed. */
function evaluate(fixture: Fixture, result: FixtureResult | undefined): string[] {
  if (!result) return ['no result'];
  const failures = fixture.cases.map((testCase) => checkCase(testCase, result.outcomes.get(testCase.id)));
  const texts = (kind: CaseFailure['kind']) =>
    failures.filter((failure) => failure?.kind === kind).map((failure) => failure!.text);
  const missing = texts('missing');
  const reasons = [
    summarize('mismatched', texts('mismatch')),
    summarize('errored', texts('error')),
    missing.length
      ? `${missing.length} missing (${missing.slice(0, 3).join(', ')}${missing.length > 3 ? ', ...' : ''})${result.stderr.trim() ? `: ${oneLine(result.stderr)}` : ''}`
      : undefined,
  ].filter((reason): reason is string => Boolean(reason));
  if (!reasons.length) return [];
  const passed = failures.filter((failure) => !failure).length;
  return [`${passed}/${fixture.cases.length} cases`, ...reasons];
}

/** Whether a failing program is worth another run (a mismatch is deterministic). */
function retryable(reasons: string[]): boolean {
  return reasons.some((reason) => /missing|errored|no result/i.test(reason));
}

/** Per-language pass counts, heaviest language first. */
function languageStats(
  fixtures: Fixture[],
  failed: Set<string>,
): [LanguageId, { passed: number; total: number }][] {
  const stats = new Map<LanguageId, { passed: number; total: number }>();
  for (const fixture of fixtures) {
    const entry = stats.get(fixture.language) ?? { passed: 0, total: 0 };
    entry.total++;
    if (!failed.has(fixtureKey(fixture))) entry.passed++;
    stats.set(fixture.language, entry);
  }
  return Array.from(stats).sort(
    (left, right) => right[1].total - left[1].total || left[0].localeCompare(right[0]),
  );
}

/** Writes the run summary to the GitHub Actions step summary when present. */
function writeSummary(
  stats: [LanguageId, { passed: number; total: number }][],
  failed: Fixture[],
  outcomes: Map<string, OutcomeRecord>,
): void {
  const file = process.env.GITHUB_STEP_SUMMARY;
  if (!file) return;
  const passed = stats.reduce((sum, [, entry]) => sum + entry.passed, 0);
  const total = stats.reduce((sum, [, entry]) => sum + entry.total, 0);
  const lines = [
    '## Problem verification',
    '',
    `**${percent(passed, total)}** verified (${passed}/${total} programs).`,
    '',
    '| Language | Verified | Programs | Percentage |',
    '| --- | --- | --- | --- |',
    ...stats.map(
      ([language, entry]) =>
        `| ${language} | ${entry.passed} | ${entry.total} | ${percent(entry.passed, entry.total)} |`,
    ),
  ];
  if (failed.length) {
    lines.push('', '<details><summary>Failed programs</summary>', '');
    for (const fixture of failed) {
      lines.push(
        `- \`${fixture.language}/${fixture.slug}\`: ${outcomes.get(fixtureKey(fixture))?.reasons.join('; ')}`,
      );
    }
    lines.push('', '</details>');
  }
  appendFileSync(file, `${lines.join('\n')}\n`);
}

/** Prints the run's percentage and per-language results, and the Actions summary. */
function report(fixtures: Fixture[], outcomes: Map<string, OutcomeRecord>): void {
  const failed = fixtures.filter((fixture) => outcomes.get(fixtureKey(fixture))?.reasons.length);
  const passed = fixtures.length - failed.length;
  console.log(`verified ${passed}/${fixtures.length} programs (${percent(passed, fixtures.length)})`);
  const stats = languageStats(fixtures, new Set(failed.map(fixtureKey)));
  for (const [language, entry] of stats) {
    console.log(`  ${language}: ${entry.passed}/${entry.total} (${percent(entry.passed, entry.total)})`);
  }
  for (const fixture of failed) {
    console.log(
      `FAIL ${fixture.language}/${fixture.slug}: ${outcomes.get(fixtureKey(fixture))!.reasons.join('; ')}`,
    );
  }
  writeSummary(stats, failed, outcomes);
}

/* -------------------------------- main ------------------------------- */

/** The table's denominator: the record's counts, or the shipped problem set's. */
function solutionsFor(record: VerifiedRecord, recordFile: string): Map<LanguageId, number> {
  return record.solutions
    ? new Map(Object.entries(record.solutions) as [LanguageId, number][])
    : shippedTotals(recordFile);
}

/** `--merge-records`: unions partial records and rewrites the table. */
function mergeMode(options: Options, record: VerifiedRecord): void {
  const merged = mergeRecords(record, options.paths);
  writeRecord(options.record, merged);
  if (!options.noTable) {
    updateTable(options.table, merged.problems, solutionsFor(merged, options.record));
  }
  console.log(`merged ${options.paths.length} records into ${path.relative(ROOT, options.record)}`);
}

/** Folds a run's passing fixtures into the record and rewrites the table. */
function updateRecord(
  options: Options,
  record: VerifiedRecord,
  fixtures: Fixture[],
  outcomes: Map<string, OutcomeRecord>,
): void {
  const source = sourceTotals();
  if (source) {
    record.solutions = Object.fromEntries(
      Array.from(source).sort(([left], [right]) => left.localeCompare(right)),
    );
  }
  for (const fixture of fixtures) {
    if (outcomes.get(fixtureKey(fixture))?.reasons.length) continue;
    const languages = new Set(record.problems[fixture.slug] ?? []);
    languages.add(fixture.language);
    record.problems[fixture.slug] = Array.from(languages).sort();
  }
  writeRecord(options.record, record);
  if (options.pruneFailed) {
    for (const fixture of fixtures) {
      if (!outcomes.get(fixtureKey(fixture))?.reasons.length) continue;
      if (pruneLanguage(fixture)) console.log(`pruned ${fixture.language}/${fixture.slug}`);
    }
  }
  if (!options.noTable) {
    updateTable(options.table, record.problems, solutionsFor(record, options.record));
  }
}

/**
 * Removes one language from its problem file, keeping every other field and
 * language. A solution that failed verification must not stay shipped, or the
 * app would offer code the harness cannot run.
 */
function pruneLanguage(fixture: Fixture): boolean {
  const data = JSON.parse(readFileSync(fixture.file, 'utf8')) as unknown;
  let changed = false;
  const prune = (problem: Problem): Problem => {
    if (problem.slug !== fixture.slug || !problem.languages?.[fixture.language]) return problem;
    const languages = { ...problem.languages };
    delete languages[fixture.language];
    changed = true;
    return { ...problem, languages };
  };
  let next: unknown;
  if (Array.isArray(data)) next = data.map(prune);
  else if (data && typeof data === 'object' && Array.isArray((data as { problems?: Problem[] }).problems)) {
    const wrapper = data as { problems: Problem[] };
    next = { ...wrapper, problems: wrapper.problems.map(prune) };
  } else next = prune(data as Problem);
  if (changed) writeFileSync(fixture.file, `${JSON.stringify(next, null, 1)}\n`);
  return changed;
}

/** The default mode: runs the selected programs and reports them. */
async function verifyMode(
  options: Options,
  record: VerifiedRecord,
  recorded: Map<string, Set<LanguageId>>,
): Promise<void> {
  const fixtures = selectFixtures(options, recorded);
  console.log(
    `${fixtures.length} programs to verify` + (options.all ? '' : ' (recorded solutions skipped)'),
  );
  const outcomes = await verify(fixtures, options);
  if (options.update) updateRecord(options, record, fixtures, outcomes);
  report(fixtures, outcomes);
}

async function main(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  const record = readRecord(options.record);
  const recorded = new Map(
    Object.entries(record.problems).map(([slug, languages]) => [slug, new Set(languages)]),
  );
  if (options.listLanguages) {
    listLanguages(options, recorded);
  } else if (options.mergeRecords) {
    mergeMode(options, record);
  } else {
    await verifyMode(options, record, recorded);
  }
}

await main();
