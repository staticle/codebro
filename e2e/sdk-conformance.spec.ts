import { test, expect, openHarness } from './fixtures';
import { LANGUAGES } from '../src/languages';
import { driverSpecFor } from '../src/engine/driver/types';
import { ECHO_PROBLEMS, echoSolution, expectedEchoRecord } from './fixtures/echo-solutions';
import { matchesLanguageOutput } from '../scripts/harness-run';
import type { EngineRunRequest, LanguageId } from '../src/types';

/**
 * Browser half of the SDK conformance gate: the same echo solutions the Docker
 * shim runs, through the app's real language workers. Every case's output must
 * decode to the exact record the SDK's `parseCaseArgs` specifies, in the
 * language's own driver shape.
 *
 * The cases' own `expected` fields belong to the source problems, so the
 * engine's pass/fail status is meaningless here; only `error` and `timeout`
 * outcomes count as failures before the record comparison.
 */

/** `CODEBRO_RUN_LANGS=go,rust` narrows the matrix, like the other suites. */
const ONLY = (process.env.CODEBRO_RUN_LANGS ?? '')
  .split(',')
  .map((language) => language.trim())
  .filter(Boolean);

function selected(language: LanguageId): boolean {
  return ONLY.length === 0 || ONLY.includes(language);
}

const FAST = LANGUAGES.filter((language) => selected(language.id));

/** Problems a language's driver does not model, shared with the Docker gate. */
const SKIPPED: Partial<Record<LanguageId, string[]>> = {
  // C has no representation past two dimensions.
  c: ['echo-deep-arrays'],
};

for (const language of FAST) {
  test(`${language.id}: echo solutions decode every SDK shape`, async ({ workerPage }) => {
    test.setTimeout(30 * 60_000);
    await openHarness(workerPage);
    const failures: string[] = [];
    for (const problem of ECHO_PROBLEMS) {
      if ((SKIPPED[language.id] ?? []).includes(problem.slug)) continue;
      const request: EngineRunRequest = {
        language: language.id,
        code: echoSolution(language.id, driverSpecFor(problem)),
        problem,
        cases: problem.testCases,
      };
      const result = await workerPage.evaluate((req) => window.e2e.run(req), request);
      if (result.compileError) {
        failures.push(`${problem.slug}: compile error\n${result.compileError}`);
        continue;
      }
      problem.testCases.forEach((testCase, index) => {
        const caseResult = result.cases[index];
        const record = expectedEchoRecord(problem, testCase, language.id);
        if (!caseResult || caseResult.status === 'error' || caseResult.status === 'timeout') {
          failures.push(
            `${problem.slug} [${testCase.id}]: ${caseResult?.status ?? 'missing'} ${caseResult?.stderr ?? ''}`.trim(),
          );
          return;
        }
        if (!matchesLanguageOutput(caseResult.actual, record)) {
          failures.push(
            `${problem.slug} [${testCase.id}]: expected ${JSON.stringify(record)}, got ${caseResult.actual}`,
          );
        }
      });
    }
    expect(failures, `${language.id}:\n\n${failures.join('\n\n')}`).toEqual([]);
  });
}