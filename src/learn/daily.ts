/** Daily problem picking and streak math. */
import type { ProblemSummary } from '../types';
import { addDays, todayKey } from './day';

/** Problems solved per local day, keyed by date key. */
type Activity = Record<string, number[]>;

/** FNV-1a hash of a string, as an unsigned 32-bit integer. */
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 0x01000193);
  }
  return value >>> 0;
}

/**
 * The problem of the day: stable for a given date and corpus, so every client
 * picks the same problem without storing anything.
 */
export function dailyProblem(date: string, problems: ProblemSummary[]): ProblemSummary | undefined {
  return problems.length ? problems[hash(date) % problems.length] : undefined;
}

/** True when the day has any solved activity. */
function active(activity: Activity, day: string): boolean {
  return (activity[day]?.length ?? 0) > 0;
}

/**
 * The current streak: consecutive active days ending today, or ending
 * yesterday when today has not been solved yet (so a streak is not lost
 * before the day is over).
 */
export function currentStreak(activity: Activity, today = todayKey()): number {
  let day = active(activity, today) ? today : addDays(today, -1);
  let streak = 0;
  while (active(activity, day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

/** The longest streak ever recorded. */
export function bestStreak(activity: Activity): number {
  const days = Object.keys(activity)
    .filter((day) => active(activity, day))
    .sort();
  let best = 0;
  let run = 0;
  let previous: string | undefined;
  for (const day of days) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}

/** Problems solved on a day. */
export function solvedOn(activity: Activity, day: string): number[] {
  return activity[day] ?? [];
}
