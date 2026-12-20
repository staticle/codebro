import { readFileSync } from 'node:fs';
import { test, expect, openHarness } from './fixtures';
import { LANGUAGES } from '../src/languages';
import { driverSpecFor } from '../src/engine/driver/types';
import { functionTemplate } from '../src/engine/driver/templates';
import type { EngineRunRequest, LanguageId, Problem } from '../src/types';

/**
 * Compile coverage for every language's starter template.
 *
 * Each language opens on the template the editor generates for a problem
 * (`functionTemplate`), and the engine builds its real driver around it, so a
 * signature the driver cannot decode - or a type the language cannot spell -
 * shows up as a compile error instead of a silent wrong answer. The fixture
 * problems cover scalars, 1D/2D/3D arrays, heterogeneous values and LeetCode's
 * node shapes.
 *
 * The stub bodies do not solve the problems, so cases may fail; the assertion
 * is that every language compiles and reports one result per case. Racket runs
 * in the guest and is the slowest case, so it runs last.
 */

const PROBLEMS = (
  JSON.parse(readFileSync(new URL('./fixtures/all-types.json', import.meta.url), 'utf8')) as {
    problems: Problem[];
  }
).problems;

/** One ingested doocs problem, with its verified reference solution. */
const INGESTED = JSON.parse(
  readFileSync(new URL('../problems/leetcode/two-sum.json', import.meta.url), 'utf8'),
) as Problem;

/** `CODEBRO_RUN_LANGS=go,rust` narrows the matrix, like the debug suite. */
const ONLY = (process.env.CODEBRO_RUN_LANGS ?? '')
  .split(',')
  .map((language) => language.trim())
  .filter(Boolean);

function selected(language: LanguageId): boolean {
  return ONLY.length === 0 || ONLY.includes(language);
}

const FAST = LANGUAGES.filter((language) => language.runtime === 'fast' && selected(language.id));
const VM = LANGUAGES.filter((language) => language.runtime === 'vm' && selected(language.id));

/**
 * Problems a language's driver does not model. C follows LeetCode's convention,
 * which passes one size companion and one column-size array; arrays past two
 * dimensions have no agreed C representation, so its driver reports them as
 * unsupported rather than guessing. The template and the stdin codec still
 * cover the type (see `problems.spec.ts`).
 */
const SKIPPED: Partial<Record<LanguageId, string[]>> = {
  c: ['deep-arrays'],
};

/** Runs every fixture problem through one language and asserts a clean compile. */
async function compileAll(page: import('@playwright/test').Page, language: LanguageId) {
  await openHarness(page);
  const failures: string[] = [];
  const skipped = SKIPPED[language] ?? [];
  for (const problem of PROBLEMS) {
    if (skipped.includes(problem.slug)) continue;
    const code = functionTemplate(language, driverSpecFor(problem));
    const request: EngineRunRequest = {
      language,
      code,
      problem,
      cases: problem.testCases,
    };
    const result = await page.evaluate((req) => window.e2e.run(req), request);
    if (result.compileError) {
      failures.push(`${problem.slug}:\n${result.compileError}\n--- template ---\n${code}`);
    } else if (result.cases.length !== problem.testCases.length) {
      failures.push(`${problem.slug}: ${result.cases.length} results for ${problem.testCases.length} cases`);
    }
  }
  expect(failures, `${language}:\n\n${failures.join('\n\n')}`).toEqual([]);
}

for (const language of FAST) {
  test(`${language.id}: every fixture template compiles`, async ({ workerPage }) => {
    test.setTimeout(30 * 60_000);
    await compileAll(workerPage, language.id);
  });
}

for (const language of VM) {
  test(`${language.id}: every fixture template compiles in the guest`, async ({ workerPage }) => {
    test.setTimeout(45 * 60_000);
    await compileAll(workerPage, language.id);
  });
}

test('parallel case runs return every result in order', async ({ workerPage }) => {
  await openHarness(workerPage);
  const problem = PROBLEMS[0];
  const base = problem.testCases[0];
  const cases = Array.from({ length: 40 }, (_, index) => ({ ...base, id: `case-${index + 1}` }));
  const request: EngineRunRequest = {
    language: 'javascript',
    code: functionTemplate('javascript', driverSpecFor(problem)),
    problem,
    cases,
  };
  const result = await workerPage.evaluate((req) => window.e2e.run(req), request);
  expect(result.compileError).toBeUndefined();
  expect(result.cases.map((entry) => entry.caseId)).toEqual(cases.map((entry) => entry.id));
});

test('parallel python case runs return every result in order', async ({ workerPage }) => {
  await openHarness(workerPage);
  const problem = PROBLEMS[0];
  const base = problem.testCases[0];
  const cases = Array.from({ length: 40 }, (_, index) => ({ ...base, id: `case-${index + 1}` }));
  const request: EngineRunRequest = {
    language: 'python',
    code: functionTemplate('python', driverSpecFor(problem)),
    problem,
    cases,
  };
  const result = await workerPage.evaluate((req) => window.e2e.run(req), request);
  expect(result.compileError).toBeUndefined();
  expect(result.cases.map((entry) => entry.caseId)).toEqual(cases.map((entry) => entry.id));
});

test('an ingested problem passes in the browser', async ({ workerPage }) => {
  await openHarness(workerPage);
  const solution = INGESTED.languages?.python3?.solution ?? '';
  const request: EngineRunRequest = {
    language: 'python',
    code: solution,
    problem: INGESTED,
    cases: INGESTED.testCases,
  };
  const result = await workerPage.evaluate((req) => window.e2e.run(req), request);
  expect(result.compileError).toBeUndefined();
  expect(result.status).toBe('pass');
  expect(result.cases).toHaveLength(INGESTED.testCases.length);
});
