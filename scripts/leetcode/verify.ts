/**
 * Stage 3: run the adapted solutions through the Docker shim and keep only the
 * cases every language agrees on.
 *
 * Round 1 executes each problem's reference solution (Python for plain types,
 * Java and friends for node types) to turn generated inputs into expected
 * outputs. Round 2 executes every other adapted solution on the surviving cases
 * and compares outputs with the reference. Cases that error or disagree are
 * dropped; a language that fails wholesale is excluded with its reason.
 *
 * Docker work is split across several containers, each with its own fixture and
 * result directory and a balanced share of the programs. Compiled languages
 * embed every case in one program (a compile dominates a run), while
 * interpreted languages use small chunks so one slow case cannot take its
 * neighbours down. Cases that never report a result (a hang, a crash) are
 * retried in small repair chunks before they are treated as failed.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { outputsMatch } from '../../src/engine/fast/harness';
import { parseValueType } from '../../src/engine/driver/types';
import type { LanguageId, Problem, TestCase } from '../../src/types';
import { adaptSolutions } from './adapt';
import type { AdaptedSolution, CasesFile, RawProblem, VerifiedCase, VerifiedFile } from './model';
import { CHECKS, parsedCases, writeProgram } from '../programs';

/** Shell command that compiles and runs one language's program. */
const RUN_COMMANDS: Partial<Record<LanguageId, string>> = {
  python3: 'python3 -u Main.py',
  python: 'python3 -u Main.py',
  javascript: 'node --max-old-space-size=1024 run.cjs',
  typescript: 'node --max-old-space-size=1024 run.cjs',
  java: 'javac -d out Main.java && java -cp out Main',
  // -O0: the optimizer dominates the compile of a harness with hundreds of
  // embedded cases, while the cases themselves run in well under a second.
  cpp: 'clang++ -std=c++20 -O0 Main.cpp -o out.bin && ./out.bin',
  // -lm: the C prelude includes <math.h>, and clang does not link libm on its
  // own, so sqrt/sin/etc. fail to resolve without it (glibc 2.39 still needs it).
  c: 'clang -std=c17 -O0 Main.c -o out.bin -lm && ./out.bin',
  go: 'go build -o out.bin Main.go && ./out.bin',
  rust: 'rustc --edition 2021 -C opt-level=0 Main.rs -o out.bin && ./out.bin',
  ruby: 'ruby run.rb',
  php: 'php Main.php',
  swift: 'swiftc -Onone Main.swift -o out.bin -Xlinker -lm && ./out.bin',
  dart: 'dart run Main.dart',
  // `dotnet build` writes the assembly and its runtimeconfig into `out`; the
  // project file `writeProgram` emits names the assembly after itself.
  csharp: 'dotnet build Main.csproj --nologo -v q -o out && dotnet out/Main.dll',
  // The Kotlin harness compiles to JS and `run.mjs` imports the result.
  kotlin: 'kotlinc-js Main.kt -Xuse-deprecated-legacy-compiler -output out.js && node run.mjs',
  // `scala` puts the Scala libraries on the classpath; plain `java` would not.
  scala: 'scalac -d out Main.scala && scala -classpath out __CodebroHarness',
};

/** Languages whose programs are compiled before they run. */
const COMPILED: LanguageId[] = [
  'c',
  'cpp',
  'java',
  'go',
  'rust',
  'swift',
  'dart',
  'csharp',
  'kotlin',
  'scala',
];

/** Cases embedded in one compiled program: a compile costs far more than a run. */
const COMPILED_CHUNK = 200;

/** Cases per interpreted program: a recompile is free, so keep the blast radius small. */
const INTERPRETED_CHUNK = 25;

/**
 * Cap on one program's serialized case data. A problem whose generated inputs
 * are large (a 100 KB string per case, say) would otherwise embed megabytes of
 * literals, and the compiler spends minutes on a source that big.
 */
const MAX_CHUNK_BYTES = 500_000;

/**
 * Largest result file the verifier will read back. A program whose output is
 * enormous (a solution that prints a list per case, with a case that generates
 * a million entries) would otherwise exceed Node's 512 MB string limit and
 * abort the whole batch. Such a chunk is reported as failed and its cases are
 * retried in small repair chunks, which stay under the limit.
 */
const MAX_RESULT_BYTES = 128 * 1024 * 1024;

/**
 * Largest expected output a verified case may carry. A combinatorial answer can
 * be enormous — `lcci-08-07` emits every permutation of nine elements, which is
 * 160 MB across its 200 cases — and the whole verified file has to be written
 * with a single `JSON.stringify`, so a handful of such problems can push it past
 * Node's maximum string length and abort the run. Ingest drops anything over a
 * few kilobytes anyway, so nothing shippable is lost.
 */
const MAX_EXPECTED_BYTES = 64 * 1024;

/** Cases per program when retrying the cases that never reported. */
const REPAIR_CHUNK = 25;

/** Repair rounds before a case that still has no result is treated as failed. */
const REPAIR_PASSES = 3;

/** Docker containers to run at once; each gets a share of the host's jobs. */
const DEFAULT_SHARDS = 4;

/**
 * Hard cap on one shard container. A program that runs away (a solution that
 * loops while allocating) is then killed by the cgroup's OOM killer inside the
 * container instead of taking the host down with it; the shard fails and its
 * fixtures are retried like any other run failure. `VERIFY_MEMORY` overrides.
 */
const CONTAINER_MEMORY = process.env.VERIFY_MEMORY ?? '12g';

/** Startup/compile budget per language, in seconds. */
const TIMEOUTS: Partial<Record<LanguageId, number>> = {
  python3: 15,
  python: 15,
  javascript: 15,
  typescript: 15,
  php: 15,
  ruby: 15,
  c: 60,
  cpp: 60,
  java: 60,
  go: 60,
  rust: 90,
  swift: 120,
  dart: 90,
};

/** Per-case run budget, in milliseconds, added to the startup budget. */
const CASE_BUDGET_MS: Partial<Record<LanguageId, number>> = {
  python3: 1200,
  python: 1200,
  ruby: 800,
  php: 500,
  javascript: 100,
  typescript: 100,
  c: 150,
  cpp: 150,
  java: 200,
  go: 100,
  rust: 150,
  swift: 200,
  dart: 200,
};

/** Rough compile cost per program, used to balance shards. */
const LANGUAGE_WEIGHT: Partial<Record<LanguageId, number>> = {
  swift: 6,
  cpp: 5,
  java: 4,
  rust: 4,
  dart: 4,
  c: 3,
  go: 2,
};

/** Languages that support LeetCode node types, in reference preference order. */
const NODE_REFERENCES: LanguageId[] = [
  'java',
  'cpp',
  'go',
  'swift',
  'dart',
  'rust',
  'c',
];

/** Plain-type reference preference order. */
const PLAIN_REFERENCES: LanguageId[] = [
  'python3',
  'javascript',
  'typescript',
  'java',
  'go',
  'cpp',
  'php',
  'ruby',
  'rust',
  'c',
];

/** A problem prepared for verification. */
interface Candidate {
  raw: RawProblem;
  adapted: Partial<Record<LanguageId, AdaptedSolution>>;
  cases: { id: string; args: Record<string, unknown> }[];
}

/** One fixture to write and run. */
interface Fixture {
  language: LanguageId;
  slug: string;
  problem: Problem;
  code: string;
  cases: TestCase[];
}

/** One case outcome as the harnesses report it. */
interface Outcome {
  ok: boolean;
  actual?: string;
  error?: string;
}

/** One fixture's merged results: outcomes plus how many each chunk reported. */
interface FixtureResult {
  outcomes: Map<string, Outcome>;
  /** Outcomes per chunk, in chunk order; zero means the chunk never ran. */
  counts: number[];
  stderr: string;
  exitCode: number;
}

/** How one verification round runs its programs. */
interface RunOptions {
  shards: number;
  /** Docker jobs per container. */
  jobs: number;
  chunkSizeFor(language: LanguageId): number;
  /** Restricts which solutions are executed. The reference rounds ignore it:
   *  they validate the test cases, and any working language can do that. */
  languages?: Set<string>;
  /** Keeps at most this many answered cases per problem. A large candidate
   *  pool buys enough cases to fill the quota; the extra ones would only bloat
   *  the merged file and the playground chunk. */
  capCases?: number;
}

/** True when the problem uses a node type. */
function usesNodes(raw: RawProblem): boolean {
  return [...raw.signature.params.map((param) => param.type), raw.signature.returns ?? ''].some(
    (type) => /\b(?:ListNode|TreeNode)\b/.test(type),
  );
}

/** The first adapted language in preference order. */
function referenceFor(candidate: Candidate, tried: Set<LanguageId>): LanguageId | undefined {
  const order = usesNodes(candidate.raw) ? NODE_REFERENCES : PLAIN_REFERENCES;
  return order.find(
    (language) =>
      !tried.has(language) &&
      candidate.adapted[language]?.code &&
      RUN_COMMANDS[language],
  );
}

/** Builds the playground Problem for one candidate and case set. */
function toProblem(candidate: Candidate, cases: TestCase[]): Problem {
  return {
    id: candidate.raw.id,
    slug: candidate.raw.slug,
    title: candidate.raw.title,
    difficulty: candidate.raw.difficulty,
    description: candidate.raw.description,
    examples: candidate.raw.examples,
    functionName: candidate.raw.signature.functionName,
    params: candidate.raw.signature.params,
    returns: candidate.raw.signature.returns,
    testCases: cases,
  };
}

/** Turns generated arguments into the string form TestCase stores. */
function toTestCases(cases: Candidate['cases']): TestCase[] {
  return cases.map((testCase) => ({
    id: testCase.id,
    args: Object.fromEntries(
      Object.entries(testCase.args).map(([name, value]) => [name, JSON.stringify(value)]),
    ),
    expected: '',
  }));
}

/** Cases per program for a language, before any repair retries. */
function chunkSizeFor(language: LanguageId): number {
  return COMPILED.includes(language) ? COMPILED_CHUNK : INTERPRETED_CHUNK;
}

/** The contiguous case chunks one fixture compiles into, bounded by count and size. */
function chunksFor(cases: TestCase[], chunkSize: number): TestCase[][] {
  const chunks: TestCase[][] = [];
  let current: TestCase[] = [];
  let bytes = 0;
  for (const testCase of cases) {
    const size = JSON.stringify(testCase.args).length;
    if (current.length && (current.length >= chunkSize || bytes + size > MAX_CHUNK_BYTES)) {
      chunks.push(current);
      current = [];
      bytes = 0;
    }
    current.push(testCase);
    bytes += size;
  }
  if (current.length) chunks.push(current);
  return chunks.length ? chunks : [[]];
}

/** The fixture slug for one chunk, so each program embeds only its slice. */
function chunkSlug(slug: string, index: number): string {
  return `${slug}~${index}`;
}

/** A fixture's identity across the initial run and its repair passes. */
function fixtureKey(fixture: Fixture): string {
  return `${fixture.language}:${fixture.slug}`;
}

/** The fixture directory one shard's container mounts. */
function fixturesRoot(root: string, shard: number): string {
  return path.join(root, 'build/leetcode/fixtures', `shard-${shard}`);
}

/** The result directory one shard's container writes. */
function resultsRoot(root: string, shard: number): string {
  return path.join(root, 'build/leetcode/results', `shard-${shard}`);
}

/** A per-program timeout: compile/startup plus a per-case run budget. */
function timeoutFor(language: LanguageId, caseCount: number): number {
  const startup = (TIMEOUTS[language] ?? 60) * 1000;
  const budget = (CASE_BUDGET_MS[language] ?? 200) * caseCount;
  return Math.max(10, Math.min(600, Math.round((startup + budget) / 1000)));
}

/** A fixture's rough cost, so shards get similar total work. */
function fixtureWeight(fixture: Fixture, options: RunOptions): number {
  const chunks = chunksFor(fixture.cases, options.chunkSizeFor(fixture.language)).length;
  return chunks * (LANGUAGE_WEIGHT[fixture.language] ?? 1);
}

/** Greedy longest-processing-time split of the fixtures across shards. */
function balanceFixtures(fixtures: Fixture[], shards: number, options: RunOptions): Fixture[][] {
  const buckets = Array.from({ length: shards }, () => ({ weight: 0, fixtures: [] as Fixture[] }));
  const weighted = fixtures
    .map((fixture) => ({ fixture, weight: fixtureWeight(fixture, options) }))
    .sort((left, right) => right.weight - left.weight);
  for (const entry of weighted) {
    const bucket = buckets.reduce((smallest, candidate) =>
      candidate.weight < smallest.weight ? candidate : smallest,
    );
    bucket.fixtures.push(entry.fixture);
    bucket.weight += entry.weight;
  }
  return buckets.map((bucket) => bucket.fixtures);
}

/**
 * Writes every fixture and the manifest the Docker runner reads.
 *
 * A harness that cannot build a program (an unsupported return type, say) is
 * reported back instead of thrown: one broken language must not stop a batch.
 */
function writeFixtures(
  root: string,
  fixtures: Fixture[],
  options: RunOptions,
): Map<string, string> {
  // Kept under build/ so the template shim owns docker/fixtures exclusively
  // (Docker creates root-owned files that the host user cannot remove).
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });
  const entries: Record<string, unknown>[] = [];
  const errors = new Map<string, string>();
  for (const fixture of fixtures) {
    const chunks = chunksFor(fixture.cases, options.chunkSizeFor(fixture.language));
    for (const [index, chunk] of chunks.entries()) {
      const slug = chunkSlug(fixture.slug, index);
      const dir = path.join(root, fixture.language, slug);
      try {
        mkdirSync(dir, { recursive: true });
        writeProgram(dir, fixture.language, fixture.problem, fixture.code, parsedCases(fixture.problem, chunk));
      } catch (error) {
        errors.set(fixtureKey(fixture), error instanceof Error ? error.message : String(error));
        break;
      }
      entries.push({
        language: fixture.language,
        slug,
        dir: path.relative(root, dir),
        check: CHECKS[fixture.language].check,
        command: RUN_COMMANDS[fixture.language],
        timeout: timeoutFor(fixture.language, chunk.length),
      });
    }
  }
  writeFileSync(path.join(root, 'manifest.json'), `${JSON.stringify({ entries }, null, 2)}\n`);
  return errors;
}

/**
 * Containers this process owns. `docker run` stays in the foreground, so
 * killing the session without stopping the container leaves it running with
 * nothing to collect its results; the signal handler below removes it.
 */
const activeShards = new Set<string>();
let cleanupInstalled = false;

function stopShards(): void {
  for (const name of activeShards) {
    spawnSync('docker', ['rm', '-f', name], { stdio: 'ignore' });
  }
  activeShards.clear();
}

/** A killed session must not leave shard containers running on the host. */
function installCleanup(): void {
  if (cleanupInstalled) return;
  cleanupInstalled = true;
  const stop = (code: number) => () => {
    stopShards();
    process.exit(code);
  };
  process.once('SIGINT', stop(130));
  process.once('SIGTERM', stop(143));
  process.once('exit', stopShards);
}

/** Runs one shard's Docker container and waits for it. */
function runShard(root: string, shard: number, jobs: number): Promise<void> {
  installCleanup();
  const results = resultsRoot(root, shard);
  mkdirSync(results, { recursive: true });
  const name = `codebro-verify-${process.pid}-${shard}`;
  activeShards.add(name);
  return new Promise((resolve, reject) => {
    const child = spawn(
      'docker',
      [
        'run',
        '--rm',
        '--name',
        name,
        // Bounds the blast radius of a runaway program: the cgroup kills it
        // before the host OOM killer reaches for the desktop's session.
        '--memory',
        CONTAINER_MEMORY,
        '--memory-swap',
        CONTAINER_MEMORY,
        '--pids-limit',
        '1024',
        '-e',
        'MODE=run',
        '-e',
        `JOBS=${jobs}`,
        '-v',
        `${fixturesRoot(root, shard)}:/fixtures:ro`,
        '-v',
        `${results}:/results`,
        '-v',
        `${path.join(root, 'docker/run.py')}:/usr/local/bin/run-templates:ro`,
        'codebro-template-check',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    let output = '';
    child.stdout.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.stderr.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.on('error', (error) => {
      activeShards.delete(name);
      reject(error);
    });
    child.on('close', (code) => {
      activeShards.delete(name);
      const lines = output.trim().split('\n').filter(Boolean);
      const summary = lines[lines.length - 1] ?? 'no output';
      if (code === 0) {
        console.log(`  shard ${shard}: ${summary}`);
        resolve();
      } else {
        reject(new Error(`docker shard ${shard} exited ${code}: ${summary}`));
      }
    });
  });
}

/** Parses one language's result file into per-case outcomes. */
function parseResults(language: LanguageId, stdout: string): Map<string, Outcome> {
  const outcomes = new Map<string, Outcome>();
  if (language === 'ruby') {
    const line = stdout
      .trim()
      .split('\n')
      .reverse()
      .find((entry) => entry.startsWith('['));
    if (line) {
      try {
        for (const record of JSON.parse(line) as { caseId: string; ok: boolean; actual?: unknown; error?: string }[]) {
          outcomes.set(record.caseId, {
            ok: record.ok === true,
            actual: typeof record.actual === 'string' ? record.actual : JSON.stringify(record.actual),
            error: record.error,
          });
        }
      } catch {
        /* no results */
      }
    }
    return outcomes;
  }
  for (const line of stdout.split('\n')) {
    const index = line.indexOf('__CODEBRO_RESULT__');
    if (index < 0) continue;
    try {
      const payload = JSON.parse(line.slice(index + '__CODEBRO_RESULT__'.length)) as {
        caseId?: string;
        ok?: boolean;
        actual?: unknown;
        error?: string;
      };
      if (!payload.caseId) continue;
      outcomes.set(payload.caseId, {
        ok: payload.ok === true,
        actual: typeof payload.actual === 'string' ? payload.actual : JSON.stringify(payload.actual),
        error: payload.error,
      });
    } catch {
      /* malformed line */
    }
  }
  return outcomes;
}

/** Reads every chunk's results for a fixture and merges them. */
function readFixtureResults(
  results: string,
  fixture: Fixture,
  options: RunOptions,
): FixtureResult {
  const outcomes = new Map<string, Outcome>();
  const counts: number[] = [];
  let stderr = '';
  let exitCode = 0;
  const chunks = chunksFor(fixture.cases, options.chunkSizeFor(fixture.language));
  for (const [index] of chunks.entries()) {
    const file = path.join(results, fixture.language, `${chunkSlug(fixture.slug, index)}.json`);
    if (!existsSync(file)) {
      counts.push(0);
      stderr ||= 'no result file';
      exitCode ||= -1;
      continue;
    }
    const size = statSync(file).size;
    if (size > MAX_RESULT_BYTES) {
      counts.push(0);
      stderr ||= `result file too large (${(size / 1024 / 1024).toFixed(0)} MB)`;
      exitCode ||= -1;
      continue;
    }
    const payload = JSON.parse(readFileSync(file, 'utf8')) as {
      stdout: string;
      stderr: string;
      exitCode: number;
      timedOut: boolean;
    };
    let count = 0;
    for (const [caseId, outcome] of parseResults(fixture.language, payload.stdout)) {
      outcomes.set(caseId, outcome);
      count++;
    }
    counts.push(count);
    if (payload.exitCode !== 0) {
      stderr ||= [payload.stderr, payload.timedOut ? 'timed out' : ''].filter(Boolean).join('\n');
      exitCode ||= payload.exitCode;
    }
  }
  return { outcomes, counts, stderr, exitCode };
}

/** A fixture that could not be built: every case fails with the builder's reason. */
function failedFixture(fixture: Fixture, error: string): FixtureResult {
  return {
    outcomes: new Map(fixture.cases.map((testCase) => [testCase.id, { ok: false, error }])),
    counts: [],
    stderr: error,
    exitCode: -1,
  };
}

/** Writes, runs and reads every fixture across the configured shards. */
async function runFixtures(
  root: string,
  fixtures: Fixture[],
  options: RunOptions,
): Promise<Map<string, FixtureResult>> {
  const results = new Map<string, FixtureResult>();
  if (!fixtures.length) return results;
  const shards = balanceFixtures(
    fixtures,
    Math.max(1, Math.min(options.shards, fixtures.length)),
    options,
  );
  const errors = new Map<string, string>();
  const programs = shards.reduce(
    (sum, shard) =>
      sum +
      shard.reduce(
        (count, fixture) =>
          count + chunksFor(fixture.cases, options.chunkSizeFor(fixture.language)).length,
        0,
      ),
    0,
  );
  const started = Date.now();
  const runs = shards.map((shard, index) => {
    let buildErrors: Map<string, string>;
    try {
      buildErrors = writeFixtures(fixturesRoot(root, index), shard, options);
    } catch (error) {
      for (const fixture of shard) errors.set(fixtureKey(fixture), String(error));
      return Promise.resolve();
    }
    for (const [key, message] of buildErrors) errors.set(key, message);
    if (!shard.length) return Promise.resolve();
    // A transient Docker failure must not lose the batch: retry the shard once,
    // then mark its fixtures failed so the repair pass and the next batch go on.
    return runShard(root, index, options.jobs).catch(async (first: unknown) => {
      console.error(`  shard ${index} failed (${String(first)}); retrying`);
      try {
        await runShard(root, index, options.jobs);
      } catch (second) {
        for (const fixture of shard) errors.set(fixtureKey(fixture), String(second));
      }
    });
  });
  await Promise.all(runs);
  console.log(
    `  ran ${programs} programs in ${((Date.now() - started) / 1000).toFixed(1)}s`,
  );
  shards.forEach((shard, index) => {
    for (const fixture of shard) {
      const key = fixtureKey(fixture);
      const message = errors.get(key);
      results.set(
        key,
        message
          ? failedFixture(fixture, message)
          : readFixtureResults(resultsRoot(root, index), fixture, options),
      );
    }
  });
  return results;
}

/**
 * Runs every fixture, then retries the cases that never reported a result.
 *
 * A program that hangs or crashes loses the cases after the bad one; retrying
 * only those cases in small chunks recovers the rest. A repair chunk that
 * reports nothing at all is treated as broken (the whole program fails), so a
 * language that cannot run a problem costs one retry, not one per case.
 */
async function runWithRepair(
  root: string,
  fixtures: Fixture[],
  options: RunOptions,
): Promise<Map<string, FixtureResult>> {
  const results = await runFixtures(root, fixtures, options);
  // A chunk that never reported a case is broken (a compile error, a crash at
  // startup, a timeout before the first case); re-running it would only repeat
  // the same failure, so its cases are failed up front instead of paying for
  // repair chunks. Only chunks that reported some cases are worth repairing.
  for (const fixture of fixtures) {
    const result = results.get(fixtureKey(fixture));
    if (!result) continue;
    const chunks = chunksFor(fixture.cases, options.chunkSizeFor(fixture.language));
    chunks.forEach((chunk, index) => {
      if ((result.counts[index] ?? 0) > 0) return;
      for (const testCase of chunk) {
        if (!result.outcomes.has(testCase.id)) {
          result.outcomes.set(testCase.id, { ok: false, error: result.stderr || 'no result' });
        }
      }
    });
  }
  for (let pass = 0; pass < REPAIR_PASSES; pass++) {
    const pending = fixtures
      .map((fixture) => ({
        fixture,
        missing: fixture.cases.filter(
          (testCase) => !results.get(fixtureKey(fixture))?.outcomes.has(testCase.id),
        ),
      }))
      .filter((entry) => entry.missing.length)
      .map((entry) => ({ ...entry.fixture, cases: entry.missing }));
    if (!pending.length) break;
    console.log(`  repair pass ${pass + 1}: ${pending.length} fixtures`);
    const repair = await runFixtures(root, pending, {
      ...options,
      chunkSizeFor: () => REPAIR_CHUNK,
    });
    for (const fixture of pending) {
      const target = results.get(fixtureKey(fixture));
      const source = repair.get(fixtureKey(fixture));
      if (!target || !source) continue;
      for (const [caseId, outcome] of source.outcomes) target.outcomes.set(caseId, outcome);
      if (source.stderr && !target.stderr) target.stderr = source.stderr;
      if (source.exitCode !== 0 && target.exitCode === 0) target.exitCode = source.exitCode;
      chunksFor(fixture.cases, REPAIR_CHUNK).forEach((chunk, index) => {
        if ((source.counts[index] ?? 0) > 0) return;
        for (const testCase of chunk) {
          target.outcomes.set(testCase.id, { ok: false, error: source.stderr || 'no result' });
        }
      });
    }
  }
  for (const fixture of fixtures) {
    const result = results.get(fixtureKey(fixture));
    if (!result) continue;
    for (const testCase of fixture.cases) {
      if (!result.outcomes.has(testCase.id)) {
        result.outcomes.set(testCase.id, { ok: false, error: 'no result' });
      }
    }
  }
  return results;
}

/** The tail of a compiler/runtime error, for the drop reason. */
function errorTail(stderr: string): string {
  return stderr.trim().split('\n').slice(-4).join('\n').slice(0, 400);
}

/**
 * Why a program that exited cleanly still failed every case. The harness catches
 * each case's exception and reports it in the result payload, so the process's
 * own stderr stays empty and `errorTail` yields nothing — every Python drop read
 * `failed to run: ` with no reason at all. Fall back to the first case's error.
 */
function caseError(outcomes: (Outcome | undefined)[]): string {
  for (const outcome of outcomes) {
    const error = outcome?.error?.trim();
    if (error) return errorTail(error);
  }
  return 'no result';
}

/**
 * Compares a run's actual output with the reference's expected text. A driver
 * that returns a JSON string hands it over already decoded, so `202` arrives
 * where the expected text says `"202"` and the number/string kinds disagree on
 * every case. Retrying the comparison with the string re-encoded restores the
 * quotes the driver meant; it can only add a match, never remove one.
 */
function actualMatches(actual: string, expected: string): boolean {
  return outputsMatch(actual, expected) || outputsMatch(JSON.stringify(actual), expected);
}

/** Reads the generated cases file. */
function readCases(root: string): CasesFile {
  return JSON.parse(readFileSync(path.join(root, 'build/leetcode/cases.json'), 'utf8')) as CasesFile;
}

/** Builds the candidate list from the raw problems, adaptations and generated cases. */
function candidates(
  root: string,
  ids?: Set<number>,
  slugs?: Set<string>,
  source?: string,
): Candidate[] {
  const raws = JSON.parse(
    readFileSync(path.join(root, 'build/leetcode/raw.json'), 'utf8'),
  ) as RawProblem[];
  const cases = readCases(root).cases;
  return raws
    .filter(
      (raw) =>
        !raw.skip &&
        (!ids || ids.has(raw.id)) &&
        (!slugs || slugs.has(raw.slug)) &&
        (!source || raw.source === source),
    )
    .map((raw) => ({ raw, adapted: adaptSolutions(raw), cases: cases[raw.slug] ?? [] }))
    .filter(
      (candidate) =>
        candidate.cases.length > 0 &&
        Object.values(candidate.adapted).some((solution) => solution?.code),
    );
}

/** True when a `null` answer is a legitimate value of the declared type. */
function nullableReturn(returns: string): boolean {
  const type = parseValueType(returns);
  // An array return is an array or nothing; its elements being nullable does
  // not make the array itself nullable.
  if (type.endsWith('[]')) return false;
  return type === 'any' || type === 'object' || type === 'void' || type === 'ListNode' || type === 'TreeNode';
}

/**
 * Marks cases the reference could not answer.
 *
 * Generated inputs sometimes violate a guarantee the statement makes in prose —
 * "there is exactly one champion", "the board contains exactly one rook",
 * "exactly one element is repeated n times". A reference solution that relies on
 * the guarantee then falls off the end and yields `null`, and shipping that as
 * the expected output marks every language that answers correctly as wrong. Such
 * a case carries no information, so it is dropped here rather than written out.
 */
function dropUnanswered(outcomes: Map<string, Outcome>, returns: string): void {
  if (nullableReturn(returns)) return;
  for (const outcome of outcomes.values()) {
    if (!outcome.ok) continue;
    if (outcome.actual !== undefined && outcome.actual !== 'null') continue;
    outcome.ok = false;
    outcome.error = `no value for return type ${returns}`;
  }
}

/** Runs one reference round and records the outcomes per problem. */
async function referenceRound(
  root: string,
  candidates: Candidate[],
  tried: Map<string, Set<LanguageId>>,
  options: RunOptions,
): Promise<Map<string, { language: LanguageId; outcomes: Map<string, Outcome> }>> {
  const fixtures: Fixture[] = [];
  const chosen = new Map<string, LanguageId>();
  for (const candidate of candidates) {
    const language = referenceFor(candidate, tried.get(candidate.raw.slug) ?? new Set());
    if (!language) continue;
    chosen.set(candidate.raw.slug, language);
    const testCases = toTestCases(candidate.cases);
    fixtures.push({
      language,
      slug: candidate.raw.slug,
      problem: toProblem(candidate, testCases),
      code: candidate.adapted[language]?.code ?? '',
      cases: testCases,
    });
  }
  if (!fixtures.length) return new Map();
  const results = await runWithRepair(root, fixtures, options);
  const references = new Map<string, { language: LanguageId; outcomes: Map<string, Outcome> }>();
  for (const fixture of fixtures) {
    const outcomes = results.get(fixtureKey(fixture))?.outcomes ?? new Map<string, Outcome>();
    dropUnanswered(outcomes, fixture.problem.returns);
    const passing = Array.from(outcomes.values()).filter((outcome) => outcome.ok).length;
    if (passing === 0) {
      const triedLanguages = tried.get(fixture.slug) ?? new Set();
      triedLanguages.add(fixture.language);
      tried.set(fixture.slug, triedLanguages);
      continue;
    }
    references.set(fixture.slug, { language: fixture.language, outcomes });
  }
  return references;
}

/** Cases the reference answered, capped so a large candidate pool cannot
 *  bloat the merged file. */
function survivingCases(
  candidate: Candidate,
  reference: { outcomes: Map<string, Outcome> },
  cap?: number,
): Candidate['cases'] {
  const surviving = candidate.cases.filter((testCase) => reference.outcomes.get(testCase.id)?.ok);
  return cap ? surviving.slice(0, cap) : surviving;
}

/** Runs every non-reference solution against the reference's surviving cases. */
async function agreementRound(
  root: string,
  candidates: Candidate[],
  references: Map<string, { language: LanguageId; outcomes: Map<string, Outcome> }>,
  options: RunOptions,
): Promise<Map<string, Map<LanguageId, FixtureResult>>> {
  const fixtures: Fixture[] = [];
  for (const candidate of candidates) {
    const reference = references.get(candidate.raw.slug);
    if (!reference) continue;
    const surviving = survivingCases(candidate, reference, options.capCases);
    if (!surviving.length) continue;
    const testCases = toTestCases(surviving);
    for (const [language, solution] of Object.entries(candidate.adapted) as [LanguageId, AdaptedSolution][]) {
      if (language === reference.language || !solution.code || !RUN_COMMANDS[language]) continue;
      if (options.languages && !options.languages.has(language)) continue;
      fixtures.push({
        language,
        slug: candidate.raw.slug,
        problem: toProblem(candidate, testCases),
        code: solution.code,
        cases: testCases,
      });
    }
  }
  const byProblem = new Map<string, Map<LanguageId, FixtureResult>>();
  if (!fixtures.length) return byProblem;
  const results = await runWithRepair(root, fixtures, options);
  for (const fixture of fixtures) {
    const result = results.get(fixtureKey(fixture));
    if (!result) continue;
    let entry = byProblem.get(fixture.slug);
    if (!entry) {
      entry = new Map();
      byProblem.set(fixture.slug, entry);
    }
    entry.set(fixture.language, result);
  }
  return byProblem;
}

/**
 * Seeds a candidate's reference from the cases the merged file already holds.
 *
 * The recorded cases are the ones a reference run already accepted, so their
 * expected values stand in for that run's outcomes. Only cases this candidate
 * still has are seeded: a case that disappeared cannot be reported on, and a
 * candidate whose cases do not overlap the record at all must run for real.
 */
function reuseReference(
  candidate: Candidate,
  existing: Record<string, VerifiedProblem>,
  references: Map<string, { language: LanguageId; outcomes: Map<string, Outcome> }>,
): boolean {
  const entry = existing[candidate.raw.slug];
  if (!entry) return false;
  const recorded = new Map(entry.cases.map((testCase) => [testCase.id, testCase.expected]));
  const outcomes = new Map<string, Outcome>();
  for (const testCase of candidate.cases) {
    const expected = recorded.get(testCase.id);
    if (expected !== undefined) outcomes.set(testCase.id, { ok: true, actual: expected });
  }
  // The merged file may predate the check in `dropUnanswered`; applying it here
  // as well keeps a reused case set from carrying an unanswerable case forward.
  dropUnanswered(outcomes, candidate.raw.signature.returns);
  if (!outcomes.size) return false;
  references.set(candidate.raw.slug, { language: entry.reference, outcomes });
  return true;
}

/** Verifies every candidate and writes `build/leetcode/verified.json`. */
export async function verifyProblems(
  root: string,
  options: {
    jobs: number;
    rounds: number;
    shards?: number;
    ids?: Set<number>;
    slugs?: Set<string>;
    source?: string;
    merge?: boolean;
    languages?: Set<string>;
    /** Trusts cases the merged file already carries instead of re-running the
     *  reference solution to re-derive them. Only safe when the test cases have
     *  not changed since that run: adding a language cannot change them. */
    reuseCases?: boolean;
    /** Drops a language on any mismatch instead of removing the cases it
     *  disagreed on. See the note at the dispute site. */
    noDispute?: boolean;
    /** Keeps at most this many answered cases per problem, for a run fed by a
     *  candidate pool larger than the quota it wants to keep. */
    capCases?: number;
  },
): Promise<void> {
  const cpus = availableParallelism();
  const shards = Math.max(1, options.shards ?? Math.min(DEFAULT_SHARDS, cpus));
  const jobs = Math.max(1, Math.floor(options.jobs / shards));
  const runOptions: RunOptions = { shards, jobs, chunkSizeFor, languages: options.languages, capCases: options.capCases };
  console.log(`docker: ${shards} shards x ${jobs} jobs`);
  const all = candidates(root, options.ids, options.slugs, options.source);
  const tried = new Map<string, Set<LanguageId>>();
  const references = new Map<string, { language: LanguageId; outcomes: Map<string, Outcome> }>();
  const out = path.join(root, 'build/leetcode/verified.json');
  const existing =
    options.merge && existsSync(out) ? pruneOversized(readVerified(root).problems) : {};
  // Re-deriving the expected outputs costs one reference program per problem
  // per case chunk, which on a language-only pass is most of the wall clock and
  // re-proves what the merged file already states. Reuse the recorded cases and
  // spend the run on the languages that are actually new.
  const reused = options.reuseCases ? all.filter((candidate) => reuseReference(candidate, existing, references)) : [];
  if (reused.length) console.log(`reusing recorded cases for ${reused.length} problems`);
  const reusedSlugs = new Set(reused.map((candidate) => candidate.raw.slug));
  let pending = all.filter((candidate) => !reusedSlugs.has(candidate.raw.slug));
  for (let round = 0; round < options.rounds && pending.length; round++) {
    const results = await referenceRound(root, pending, tried, runOptions);
    for (const [slug, result] of results) references.set(slug, result);
    pending = pending.filter((candidate) => !references.has(candidate.raw.slug));
    // Name the stragglers while there are few enough to read: a problem that
    // exhausts every round is excluded from the set, and this is the only
    // record of which ones and why.
    const names = pending.map((candidate) => candidate.raw.slug);
    console.log(
      `reference round ${round + 1}: ${results.size} problems verified, ${pending.length} retry` +
        (names.length && names.length <= 20 ? ` (${names.join(', ')})` : ''),
    );
  }

  const agreement = await agreementRound(root, all, references, runOptions);
  const problems: Record<string, VerifiedProblem> = {};
  for (const candidate of all) {
    const reference = references.get(candidate.raw.slug);
    if (!reference) continue;
    const surviving = survivingCases(candidate, reference, options.capCases);
    if (!surviving.length) continue;
    // In-place problems return nothing; the playground only compares return values.
    const outputs = surviving.map((testCase) => (reference.outcomes.get(testCase.id)?.actual ?? '').trim());
    if (outputs.every((output) => output === '' || output === 'null' || output === 'undefined')) continue;

    const dropped: Partial<Record<LanguageId, string>> = {};
    const agreeing: LanguageId[] = [reference.language];
    const disputed = new Set<string>();
    const languageResults = agreement.get(candidate.raw.slug) ?? new Map();
    for (const [language, result] of languageResults) {
      const total = surviving.length;
      const outcomes = surviving.map((testCase) => result.outcomes.get(testCase.id));
      const missing = outcomes.filter((outcome) => !outcome).length;
      if (missing > total * 0.5 || outcomes.filter((outcome) => outcome?.ok).length === 0) {
        dropped[language] = `failed to run: ${errorTail(result.stderr) || caseError(outcomes)}`;
        continue;
      }
      const mismatches = surviving.filter((testCase, index) => {
        const outcome = outcomes[index];
        const expected = reference.outcomes.get(testCase.id)?.actual ?? '';
        return !outcome || !outcome.ok || !actualMatches(outcome.actual ?? '', expected);
      });
      // Disputing is the right call when both sides are hand-written: the case
      // is as likely to be wrong as the solution. A pass that only adds a
      // machine-written language has no such symmetry — the new solution is the
      // suspect and the case is the evidence — so there it must drop the
      // language rather than delete a case every other language agreed on.
      if (mismatches.length > total * 0.5 || (options.noDispute && mismatches.length)) {
        dropped[language] = `disagreed on ${mismatches.length}/${total} cases`;
        continue;
      }
      for (const testCase of mismatches) disputed.add(testCase.id);
      if (!mismatches.length) agreeing.push(language);
    }

    const cases: VerifiedCase[] = surviving
      .filter((testCase) => !disputed.has(testCase.id))
      .map((testCase) => ({
        id: testCase.id,
        args: testCase.args,
        expected: reference.outcomes.get(testCase.id)?.actual ?? '',
      }))
      .filter((testCase) => testCase.expected.length <= MAX_EXPECTED_BYTES);
    if (!cases.length) continue;
    problems[candidate.raw.slug] = {
      slug: candidate.raw.slug,
      reference: reference.language,
      cases,
      languages: agreeing,
      dropped,
    };
  }

  // A language-filtered run only knows about the languages it executed, so a
  // plain spread would erase every other language the file already recorded for
  // those problems. Union them instead, minus anything this run saw fail.
  const merged = options.languages ? unionLanguages(existing, problems) : { ...existing, ...problems };
  writeFileSync(out, `${JSON.stringify({ problems: merged } satisfies VerifiedFile)}\n`);
  const totalCases = Object.values(problems).reduce((sum, problem) => sum + problem.cases.length, 0);
  const languageCounts = new Map<LanguageId, number>();
  for (const problem of Object.values(problems)) {
    for (const language of problem.languages) {
      languageCounts.set(language, (languageCounts.get(language) ?? 0) + 1);
    }
  }
  console.log(`verified ${Object.keys(problems).length} problems, ${totalCases} cases`);
  console.log(
    Array.from(languageCounts)
      .sort((left, right) => right[1] - left[1])
      .map(([language, count]) => `  ${language}: ${count}`)
      .join('\n'),
  );
  const dropped = Object.values(problems).flatMap((problem) => Object.entries(problem.dropped));
  console.log(`dropped ${dropped.length} language solutions`);
}

/**
 * Folds a language-filtered run into the file it was merged onto: languages the
 * file already had are kept, languages this run saw fail are removed, and the
 * cases come from the fresh run because the reference may have shifted.
 */
function unionLanguages(
  existing: VerifiedFile['problems'],
  fresh: VerifiedFile['problems'],
): VerifiedFile['problems'] {
  const merged = { ...existing };
  for (const [slug, problem] of Object.entries(fresh)) {
    const prior = existing[slug];
    if (!prior) {
      merged[slug] = problem;
      continue;
    }
    const dropped = { ...prior.dropped, ...problem.dropped };
    // A language this run just proved must not stay condemned by an earlier
    // run's failure. `prior.dropped` is history; `problem.languages` is this
    // run's evidence, and evidence wins, or a solution that failed once can
    // never be recorded again no matter how often it is re-verified.
    for (const language of problem.languages) delete dropped[language];
    merged[slug] = {
      ...problem,
      languages: [...new Set([...prior.languages, ...problem.languages])].filter(
        (language) => !(language in dropped),
      ),
      dropped,
    };
  }
  return merged;
}

/** Reads the verified file. */
function readVerified(root: string): VerifiedFile {  return JSON.parse(readFileSync(path.join(root, 'build/leetcode/verified.json'), 'utf8')) as VerifiedFile;
}

/**
 * Drops the oversized cases from an already-verified set, so a merge keeps the
 * file under the write limit even when an earlier run stored them.
 */
function pruneOversized(problems: VerifiedFile['problems']): VerifiedFile['problems'] {
  return Object.fromEntries(
    Object.entries(problems)
      .map(([slug, problem]) => [
        slug,
        { ...problem, cases: problem.cases.filter((c) => c.expected.length <= MAX_EXPECTED_BYTES) },
      ])
      .filter(([, problem]) => (problem as VerifiedFile['problems'][string]).cases.length > 0),
  ) as VerifiedFile['problems'];
}
