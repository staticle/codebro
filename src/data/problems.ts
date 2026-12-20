import { driverSpecFor, functionTemplate } from '../engine/driver';
import type { LanguageId, Problem, ProblemSummary, TestCase } from '../types';
import { summaryOf } from './problem-summary';
import { PROBLEM_INDEX } from './problems/index.generated';

/** Problem files, emitted as one dynamic-import chunk each by Vite. */
const LOADERS = import.meta.glob<{ default: Problem }>('./problems/*.json');

/**
 * Case pages, one per ingest page (see the ingest's `CASE_PAGE_BYTES`). Every
 * problem's cases live here, not in its own chunk, so the page renders before
 * they arrive. They sit in a subdirectory so the problem glob above never
 * mistakes one for a problem.
 */
const CASE_LOADERS = import.meta.glob<{ default: { cases: TestCase[] } }>('./problems/cases/*.json');

/**
 * Problems the host page provided before the bundle ran. The e2e suite uses
 * this to open the workspace on a fixture problem.
 */
function injectedProblems(): Problem[] {
  if (typeof window === 'undefined') return [];
  const injected = (window as unknown as { __CODEBRO_PROBLEMS__?: Problem[] }).__CODEBRO_PROBLEMS__;
  return injected ?? [];
}

/** The index entry for a full problem. */
const INJECTED = injectedProblems();
const INJECTED_BY_SLUG = new Map(INJECTED.map((problem) => [problem.slug, problem]));

/**
 * The problem index: `problems/*.json`, compiled by `npm run ingest:problems`.
 * Statements, test cases and solutions stay in per-problem chunks and load on
 * selection, so the app can ship thousands of problems without one huge bundle.
 */
export const PROBLEM_SUMMARIES: ProblemSummary[] = [
  ...INJECTED.map(summaryOf),
  ...PROBLEM_INDEX,
];

/**
 * Case pages fetched so far, keyed by slug. Reopening a problem (or two loads
 * racing while the pages are in flight) reuses one fetch and one parse.
 */
const LOADED_CASES = new Map<string, Promise<TestCase[]>>();

/**
 * Loads one problem's shell: statement, starters, solutions and metadata.
 * Test cases are not part of it; `loadProblemCases` fills them in, so the page
 * renders before a multi-megabyte case payload arrives.
 */
export async function loadProblem(slug: string): Promise<Problem | undefined> {
  const injected = INJECTED_BY_SLUG.get(slug);
  if (injected) return injected;
  const loader = LOADERS[`./problems/${slug}.json`];
  if (!loader) return undefined;
  return (await loader()).default;
}

/**
 * The problem's cases: the ones its record carries plus every page named by
 * `caseFiles` (see the ingest's `CASE_PAGE_BYTES`). Callers render the problem
 * first and merge these in when they arrive.
 */
export function loadProblemCases(problem: Problem): Promise<TestCase[]> {
  if (!problem.caseFiles?.length) return Promise.resolve(problem.testCases);
  const cached = LOADED_CASES.get(problem.slug);
  if (cached) return cached;
  const loading = Promise.all(
    problem.caseFiles.map((file) => CASE_LOADERS[`./problems/${file}`]?.()),
  ).then((pages) => [
    ...problem.testCases,
    ...pages.flatMap((page) => page?.default.cases ?? []),
  ]);
  // A failed page must not stay cached as a rejected promise forever.
  loading.catch(() => LOADED_CASES.delete(problem.slug));
  LOADED_CASES.set(problem.slug, loading);
  return loading;
}

/** The editor's starter for a problem, from its own starter or the driver template. */
export function starterFor(
  problem: Problem | ProblemSummary,
  language: LanguageId,
): string {
  const starter = 'starter' in problem ? problem.starter?.[language] : undefined;
  return starter ?? functionTemplate(language, driverSpecFor(problem));
}
