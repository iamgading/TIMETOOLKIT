import { format, parseISO } from "date-fns";
import { id as idLocale } from "date-fns/locale";

/** ISO date string (yyyy-MM-dd) in the user's local timezone. */
export function toISODate(d: Date = new Date()): string {
  return format(d, "yyyy-MM-dd");
}

export function todayISO(): string {
  return toISODate(new Date());
}

/** Parse a yyyy-MM-dd string into a local Date (avoids UTC shift). */
export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** "Senin, 16 Juni 2026" */
export function formatLongID(iso: string): string {
  return format(fromISODate(iso), "EEEE, d MMMM yyyy", { locale: idLocale });
}

/** "Senin" */
export function formatDayID(iso: string): string {
  return format(fromISODate(iso), "EEEE", { locale: idLocale });
}

/** "16 Jun" */
export function formatShortID(iso: string): string {
  return format(fromISODate(iso), "d MMM", { locale: idLocale });
}

export function addDaysISO(iso: string, days: number): string {
  const d = fromISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function isToday(iso: string): boolean {
  return iso === todayISO();
}

/** Days between two ISO dates (a - b), positive if a after b. */
export function daysBetween(a: string, b: string): number {
  const ms = fromISODate(a).getTime() - fromISODate(b).getTime();
  return Math.round(ms / 86400000);
}

/** mm:ss from seconds */
export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function startOfWeekISO(iso: string = todayISO()): string {
  const d = fromISODate(iso);
  const day = d.getDay(); // 0 = Sun
  const diff = day === 0 ? 6 : day - 1; // make Monday the first day
  d.setDate(d.getDate() - diff);
  return toISODate(d);
}

/** ISO of the start time string (e.g. "13:00 – 15:00" -> "13:00") */
export function blockStartTime(timeRange: string): string {
  const m = timeRange.match(/(\d{1,2}:\d{2})/);
  return m ? m[1] : "";
}

export { idLocale };
