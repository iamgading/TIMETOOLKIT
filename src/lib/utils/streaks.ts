import { daysBetween, todayISO } from "./dates";

export interface StreakResult {
  current_streak: number;
  best_streak: number;
  last_active_date: string;
}

/**
 * Given an existing streak row and a new activity date, compute the updated
 * streak. Pure function — no DB access.
 */
export function advanceStreak(
  prev: { current_streak: number; best_streak: number; last_active_date: string | null } | null,
  activeDate: string = todayISO()
): StreakResult {
  if (!prev || !prev.last_active_date) {
    return { current_streak: 1, best_streak: Math.max(1, prev?.best_streak ?? 0), last_active_date: activeDate };
  }

  if (prev.last_active_date === activeDate) {
    // Already counted today — no change.
    return {
      current_streak: prev.current_streak,
      best_streak: prev.best_streak,
      last_active_date: activeDate,
    };
  }

  const gap = daysBetween(activeDate, prev.last_active_date);
  const current = gap === 1 ? prev.current_streak + 1 : 1;
  const best = Math.max(current, prev.best_streak);
  return { current_streak: current, best_streak: best, last_active_date: activeDate };
}

/**
 * Compute the current streak (consecutive days up to today) from a set of
 * active ISO dates.
 */
export function streakFromDates(dates: string[]): number {
  const set = new Set(dates);
  let streak = 0;
  let cursor = todayISO();
  // Allow the streak to count even if today has no activity yet (start from yesterday).
  if (!set.has(cursor)) {
    // check yesterday
    cursor = shift(cursor, -1);
    if (!set.has(cursor)) return 0;
  }
  while (set.has(cursor)) {
    streak++;
    cursor = shift(cursor, -1);
  }
  return streak;
}

function shift(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
}
