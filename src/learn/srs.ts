/** SM-2 spaced repetition, shared by every reviewable item. */
import { addDays, daysBetween } from './day';
import type { ReviewGrade, ReviewState } from './types';

/** SM-2 quality for each grade button (0-5). */
const GRADE_QUALITY: Record<ReviewGrade, number> = {
  again: 2,
  hard: 3,
  good: 4,
  easy: 5,
};

/** The order grades are shown in. */
export const GRADES: ReviewGrade[] = ['again', 'hard', 'good', 'easy'];

/** Labels and colors for the grade buttons. */
export const GRADE_LABELS: Record<ReviewGrade, string> = {
  again: 'Again',
  hard: 'Hard',
  good: 'Good',
  easy: 'Easy',
};

/** The ease bounds SM-2 is clamped to. */
const MIN_EASE = 1.3;
const MAX_EASE = 2.8;

/** Longest interval we schedule, in days. */
const MAX_INTERVAL = 365;

/** A fresh schedule: due today, neutral ease. */
export function newReview(today: string): ReviewState {
  return { ease: 2.5, interval: 0, reps: 0, lapses: 0, dueOn: today };
}

/** Applies one grade to a schedule (SM-2). */
export function gradeReview(state: ReviewState, grade: ReviewGrade, today: string): ReviewState {
  const quality = GRADE_QUALITY[grade];
  const ease = Math.min(
    MAX_EASE,
    Math.max(MIN_EASE, state.ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))),
  );
  if (quality < 3) {
    return {
      ease,
      interval: 1,
      reps: 0,
      lapses: state.lapses + 1,
      dueOn: addDays(today, 1),
      lastReviewedOn: today,
      lastGrade: grade,
    };
  }
  const reps = state.reps + 1;
  const interval =
    reps === 1 ? 1 : reps === 2 ? 6 : Math.min(MAX_INTERVAL, Math.round(Math.max(state.interval, 1) * ease));
  return {
    ease,
    interval,
    reps,
    lapses: state.lapses,
    dueOn: addDays(today, interval),
    lastReviewedOn: today,
    lastGrade: grade,
  };
}

/** True when the item is due on or before `today`. */
export function isDue(state: ReviewState, today: string): boolean {
  return daysBetween(state.dueOn, today) >= 0;
}

/** How overdue an item is, in days (0 when not overdue). */
export function overdueDays(state: ReviewState, today: string): number {
  return Math.max(0, daysBetween(state.dueOn, today));
}

/** Due review keys, most overdue first. */
export function dueReviewKeys(reviews: Record<string, ReviewState>, today: string): string[] {
  return Object.entries(reviews)
    .filter(([, review]) => isDue(review, today))
    .sort(([, left], [, right]) => right.dueOn.localeCompare(left.dueOn))
    .map(([key]) => key);
}

/** A short human label for a review's schedule. */
export function dueLabel(state: ReviewState | undefined, today: string): string {
  if (!state) return 'New · never reviewed';
  const late = overdueDays(state, today);
  if (late > 0) return `${late}d overdue`;
  if (state.dueOn === today) return 'Due today';
  return `Next review in ${daysBetween(today, state.dueOn)}d`;
}
