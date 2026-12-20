import type { Problem, ProblemSummary } from '../types';

/** The subset of a problem the eager index keeps. */
type SummarySource = Pick<
  Problem,
  'id' | 'slug' | 'title' | 'difficulty' | 'functionName' | 'params'
> &
  Partial<Pick<Problem, 'displayId' | 'group' | 'companies' | 'returns' | 'extra'>>;

/**
 * The eager index entry for one problem. The ingest script and the problems the
 * e2e suite injects both compile their list entries through this, so the two
 * paths cannot drift apart.
 */
export function summaryOf(problem: SummarySource): ProblemSummary {
  return {
    id: problem.id,
    slug: problem.slug,
    title: problem.title,
    ...(problem.displayId === undefined ? {} : { displayId: problem.displayId }),
    ...(problem.group === undefined ? {} : { group: problem.group }),
    ...(problem.companies === undefined ? {} : { companies: problem.companies }),
    ...(Array.isArray(problem.extra?.tags) ? { tags: problem.extra.tags as string[] } : {}),
    ...(typeof problem.extra?.category === 'string' ? { category: problem.extra.category } : {}),
    ...(problem.extra?.premium === true ? { premium: true } : {}),
    difficulty: problem.difficulty,
    functionName: problem.functionName,
    params: problem.params,
    ...(problem.returns === undefined ? {} : { returns: problem.returns }),
  };
}
