/** Local calendar-day helpers for streaks, reviews and activity. */

/** Local date key (`YYYY-MM-DD`). */
function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Today's local date key. */
export function todayKey(): string {
  return dateKey(new Date());
}

/** Midnight of a date key, in local time. */
function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** A date key shifted by a number of days. */
export function addDays(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  const milliseconds = parseDateKey(to).getTime() - parseDateKey(from).getTime();
  return Math.round(milliseconds / 86_400_000);
}
