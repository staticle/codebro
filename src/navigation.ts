import { useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { PROBLEM_SUMMARIES } from './data/problems';
import { PROBLEMSET_PATH } from './paths';

/** Returns a callback that opens a problem in the workspace on its own URL. */
export function useOpenProblem(): (id: number) => void {
  const navigate = useNavigate();
  return useCallback(
    (id: number) => {
      const problem = PROBLEM_SUMMARIES.find((candidate) => candidate.id === id);
      if (problem) void navigate({ to: '/problems/$slug', params: { slug: problem.slug } });
    },
    [navigate],
  );
}

/** Returns to the problemset page. */
export function useOpenProblemset(): () => void {
  const navigate = useNavigate();
  return useCallback(() => void navigate({ href: PROBLEMSET_PATH }), [navigate]);
}
