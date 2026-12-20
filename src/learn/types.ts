import type { Problem } from '../types';

/** Generated lesson problems use ids from this base up, so they never clash with the corpus. */
export const LESSON_PROBLEM_ID_BASE = 900000;

/** One imported 191_Codes lesson in the eager index. */
export interface ProLessonSummary {
  /** Stable lesson id: `pro:<topic>/<slug>`. */
  id: string;
  topic: string;
  topicSlug: string;
  slug: string;
  title: string;
  /** Number of images in the lesson body. */
  images: number;
  /** The corpus problem this lesson maps to, when one matches. */
  problemSlug?: string;
  /** Similar lessons, most similar first. */
  related: string[];
}

/** The lazy chunk for one lesson. */
export interface ProLesson extends ProLessonSummary {
  /** Cleaned markdown body: statement, examples, constraints and solution. */
  markdown: string;
  /** A runnable problem derived from the lesson when it does not map to the corpus. */
  lessonProblem?: Problem;
}

/** One entry of the spacing schedule. */
export interface ReviewState {
  /** SM-2 ease factor, clamped to [1.3, 2.8]. */
  ease: number;
  /** Current interval in days. */
  interval: number;
  /** Consecutive successful reviews. */
  reps: number;
  /** Times the item was forgotten. */
  lapses: number;
  /** Local date key (`YYYY-MM-DD`) the next review is due. */
  dueOn: string;
  /** Local date key of the last review. */
  lastReviewedOn?: string;
  /** The last grade given. */
  lastGrade?: ReviewGrade;
}

/** How well a review went; maps to SM-2's quality grades. */
export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';
