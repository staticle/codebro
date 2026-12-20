import type { ProblemGroup } from './types';

/** The doocs problem sets, in the order the problem list shows them. */
export const PROBLEM_GROUPS: { id: ProblemGroup; label: string }[] = [
  { id: 'leetcode', label: 'LeetCode' },
  { id: 'lcof', label: '剑指 Offer' },
  { id: 'lcof2', label: '剑指 Offer II' },
  { id: 'lcci', label: '程序员面试金典' },
  { id: 'lcp', label: '力扣杯' },
  { id: 'lcs', label: '力扣竞赛' },
];

/** The display label for a problem's set. */
export function groupLabel(group: ProblemGroup | undefined): string | undefined {
  return PROBLEM_GROUPS.find((entry) => entry.id === group)?.label;
}
