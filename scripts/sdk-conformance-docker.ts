/**
 * Native SDK conformance check in the Docker shim.
 *
 * Generates the same echo programs as `e2e/sdk-conformance.spec.ts`, runs them
 * with the native toolchains used by the solution verifier, and compares every
 * case's output with the SDK's `parseCaseArgs` result. This is the Docker half
 * of the browser/native SDK parity gate.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ECHO_PROBLEMS, echoSolution, expectedEchoRecord } from '../e2e/fixtures/echo-solutions';
import { driverSpecFor } from '../src/engine/driver/types';
import { matchesLanguageOutput, parseResults, RUN_COMMANDS, timeoutFor } from './harness-run';
import { parsedCases, writeProgram } from './programs';
import type { LanguageId, Problem } from '../src/types';

const ROOT = process.env.CODEBRO_ROOT ?? process.cwd();
const WORK = mkdtempSync(path.join(tmpdir(), 'codebro-sdk-conformance-'));
const FIXTURES = path.join(WORK, 'fixtures');
// Docker writes the results as root; the check reads them back afterwards.
const RESULTS = path.join(WORK, 'results');
const IMAGE = 'codebro-template-check';

/** Problems a language's driver does not model, shared with the template shim. */
const SKIPPED: Partial<Record<LanguageId, string[]>> = {
  // C has no representation past two dimensions.
  c: ['echo-deep-arrays'],
};

function generate(): { language: LanguageId; slug: string; dir: string; command: string; timeout: number }[] {
  mkdirSync(FIXTURES, { recursive: true });
  mkdirSync(RESULTS, { recursive: true });

  const entries: { language: LanguageId; slug: string; dir: string; command: string; timeout: number }[] = [];
  const languages = Object.keys(RUN_COMMANDS) as LanguageId[];
  for (const language of languages) {
    for (const problem of ECHO_PROBLEMS) {
      if ((SKIPPED[language] ?? []).includes(problem.slug)) continue;
      const dir = path.join(FIXTURES, language, problem.slug);
      mkdirSync(dir, { recursive: true });
      const cases = parsedCases(problem, problem.testCases);
      writeProgram(dir, language, problem, echoSolution(language, driverSpecFor(problem)), cases);
      entries.push({
        language,
        slug: problem.slug,
        dir: path.relative(FIXTURES, dir),
        command: RUN_COMMANDS[language],
        timeout: timeoutFor(language, cases.length),
      });
    }
  }
  writeFileSync(path.join(FIXTURES, 'manifest.json'), `${JSON.stringify({ entries }, null, 2)}\n`);
  return entries;
}

function runDocker(): void {
  const args = [
    'run', '--rm',
    '-e', 'MODE=run',
    '-e', `JOBS=${process.env.JOBS ?? '8'}`,
    '-v', `${FIXTURES}:/fixtures:ro`,
    '-v', `${RESULTS}:/results`,
    '-v', `${path.join(ROOT, 'docker/run.py')}:/usr/local/bin/run-templates:ro`,
    IMAGE,
  ];
  const result = spawnSync('docker', args, { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`docker shim exited ${result.status}`);
}

interface RunFile {
  stdout: string;
  stderr: string;
  exitCode: number;
  timedOut: boolean;
}

/** One entry's result file against the SDK record: its failures and case count. */
function checkEntry(
  entry: { language: LanguageId; slug: string },
  problem: Problem,
): { failures: string[]; checks: number } {
  const resultPath = path.join(RESULTS, entry.language, `${entry.slug}.json`);
  if (!existsSync(resultPath)) {
    return { failures: [`${entry.language}/${entry.slug}: no result file`], checks: 0 };
  }
  const file = JSON.parse(readFileSync(resultPath, 'utf8')) as RunFile;
  if (file.exitCode !== 0 || file.timedOut) {
    return {
      failures: [`${entry.language}/${entry.slug}: exit ${file.exitCode}: ${file.stderr.trim().slice(0, 800)}`],
      checks: 0,
    };
  }
  const outcomes = parseResults(entry.language, file.stdout);
  const failures: string[] = [];
  let checks = 0;
  for (const testCase of problem.testCases) {
    checks++;
    const record = expectedEchoRecord(problem, testCase, entry.language);
    const outcome = outcomes.get(testCase.id);
    if (!outcome?.ok) {
      failures.push(`${entry.language}/${entry.slug} [${testCase.id}]: no ok outcome (${outcome?.error ?? 'missing'}); stderr=${file.stderr.trim().slice(0, 300)}`);
    } else if (!matchesLanguageOutput(outcome.actual, record)) {
      failures.push(
        `${entry.language}/${entry.slug} [${testCase.id}]: expected ${JSON.stringify(record)}, got ${outcome.actual}`,
      );
    }
  }
  return { failures, checks };
}

function main(): void {
  const entries = generate();
  runDocker();
  const failures: string[] = [];
  let checks = 0;
  for (const entry of entries) {
    const problem: Problem | undefined = ECHO_PROBLEMS.find((item) => item.slug === entry.slug);
    if (!problem) continue;
    const result = checkEntry(entry, problem);
    failures.push(...result.failures);
    checks += result.checks;
  }
  console.log(`\n${checks - failures.length}/${checks} SDK echo cases matched`);
  if (failures.length) {
    for (const failure of failures) console.log(`FAIL ${failure}`);
    process.exitCode = 1;
  }
}

main();
