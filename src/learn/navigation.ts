/** Shared labels and navigation for problems and lessons. */
import { useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { LESSON_INDEX, lessonRouteSlug } from '../data/learn';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { useOpenProblem } from '../navigation';

/** Title and subtitle for a review/note key (`problem:<id>` or `pro:<topic>/<slug>`). */
export function describeItem(key: string): { title: string; subtitle: string } {
  if (key.startsWith('problem:')) {
    const id = Number(key.slice('problem:'.length));
    const problem = PROBLEM_SUMMARIES.find((entry) => entry.id === id);
    return { title: problem?.title ?? `Problem ${id}`, subtitle: problem?.difficulty ?? 'Problem' };
  }
  const lesson = LESSON_INDEX.find((entry) => entry.id === key);
  return { title: lesson?.title ?? key, subtitle: lesson?.topic ?? 'Lesson' };
}

/**
 * Returns an opener that navigates to the problem or lesson behind a key.
 * Problems open on their default tab unless `tab` names one, e.g. `notes`.
 */
export function useOpenItem(): (key: string, tab?: string) => void {
  const openProblem = useOpenProblem();
  const navigate = useNavigate();
  return useCallback(
    (key: string, tab?: string) => {
      if (key.startsWith('problem:')) {
        const id = Number(key.slice('problem:'.length));
        if (!tab) {
          openProblem(id);
          return;
        }
        const problem = PROBLEM_SUMMARIES.find((entry) => entry.id === id);
        if (problem) void navigate({ to: '/problems/$slug/$tab', params: { slug: problem.slug, tab } });
        return;
      }
      const lesson = LESSON_INDEX.find((entry) => entry.id === key);
      if (lesson) {
        void navigate({ to: '/learning/lessons/$slug', params: { slug: lessonRouteSlug(lesson) } });
      }
    },
    [openProblem, navigate],
  );
}
