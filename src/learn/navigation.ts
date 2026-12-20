/** Shared labels and navigation for problems and Pro lessons. */
import { useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { PRO_INDEX, proRouteSlug } from '../data/learn';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { useOpenProblem } from '../navigation';

/** Title and subtitle for a review/note key (`problem:<id>` or `pro:<topic>/<slug>`). */
export function describeItem(key: string): { title: string; subtitle: string } {
  if (key.startsWith('problem:')) {
    const id = Number(key.slice('problem:'.length));
    const problem = PROBLEM_SUMMARIES.find((entry) => entry.id === id);
    return { title: problem?.title ?? `Problem ${id}`, subtitle: problem?.difficulty ?? 'Problem' };
  }
  const lesson = PRO_INDEX.find((entry) => entry.id === key);
  return { title: lesson?.title ?? key, subtitle: lesson?.topic ?? 'Pro lesson' };
}

/** Returns an opener that navigates to the problem or lesson behind a key. */
export function useOpenItem(): (key: string) => void {
  const openProblem = useOpenProblem();
  const navigate = useNavigate();
  return useCallback(
    (key: string) => {
      if (key.startsWith('problem:')) {
        openProblem(Number(key.slice('problem:'.length)));
        return;
      }
      const lesson = PRO_INDEX.find((entry) => entry.id === key);
      if (lesson) {
        void navigate({ to: '/learn/pro/$slug', params: { slug: proRouteSlug(lesson) } });
      }
    },
    [openProblem, navigate],
  );
}
