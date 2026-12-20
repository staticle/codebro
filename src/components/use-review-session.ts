/** The store state and navigation shared by spaced-repetition surfaces. */
import { useMemo } from 'react';
import { todayKey } from '../learn/day';
import { useOpenItem } from '../learn/navigation';
import { dueReviewKeys } from '../learn/srs';
import { useAppStore } from '../state/store';

/** Reviews, the grader, an item opener and today's due keys. */
export function useReviewSession() {
  const reviews = useAppStore((state) => state.reviews);
  const grade = useAppStore((state) => state.gradeReview);
  const open = useOpenItem();
  const today = todayKey();
  const dueKeys = useMemo(() => dueReviewKeys(reviews, today), [reviews, today]);
  return { reviews, grade, open, today, dueKeys };
}
