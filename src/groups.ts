import type { ProblemGroup } from './types';

/** The doocs problem sets, in the order the problem list shows them. */
export const PROBLEM_GROUPS: { id: ProblemGroup; label: string }[] = [
  { id: 'leetcode', label: 'LeetCode' },
  { id: 'lcof', label: 'Cracking the Offer' },
  { id: 'lcof2', label: 'Cracking the Offer II' },
  { id: 'lcci', label: 'Cracking the Coding Interview' },
  { id: 'lcp', label: 'LeetCode Cup' },
  { id: 'lcs', label: 'LeetCode Contest' },
];

/** The display label for a problem's set. */
export function groupLabel(group: ProblemGroup | undefined): string | undefined {
  return PROBLEM_GROUPS.find((entry) => entry.id === group)?.label;
}
