import type { FocusSession } from "@/lib/types/database";
import { toISODate } from "./dates";

export interface BadgeDef {
  key: string;
  emoji: string;
  name: string;
  description: string;
}

export const BADGES: BadgeDef[] = [
  { key: "first_flame", emoji: "🔥", name: "First Flame", description: "Sesi fokus pertamamu" },
  { key: "week_warrior", emoji: "📅", name: "Week Warrior", description: "Streak 7 hari" },
  { key: "mountain_mover", emoji: "🏔", name: "Mountain Mover", description: "Streak 30 hari" },
  { key: "century", emoji: "💯", name: "Century", description: "100 total sesi" },
  { key: "lightning_round", emoji: "⚡", name: "Lightning Round", description: "5 sesi dalam satu hari" },
  { key: "night_owl", emoji: "🌙", name: "Night Owl", description: "Sesi selesai setelah 22:00" },
  { key: "early_bird", emoji: "🌅", name: "Early Bird", description: "Sesi selesai sebelum 06:00" },
];

export const BADGE_MAP: Record<string, BadgeDef> = Object.fromEntries(
  BADGES.map((b) => [b.key, b])
);

interface BadgeContext {
  totalFocusSessions: number; // including the one just completed
  currentStreak: number;
  sessionsToday: number; // including the one just completed
  endedAt: Date;
}

/**
 * Returns the badge keys that should be unlocked given the current context.
 * The caller filters out already-unlocked badges before inserting.
 */
export function evaluateBadges(ctx: BadgeContext): string[] {
  const unlocked: string[] = [];
  if (ctx.totalFocusSessions >= 1) unlocked.push("first_flame");
  if (ctx.currentStreak >= 7) unlocked.push("week_warrior");
  if (ctx.currentStreak >= 30) unlocked.push("mountain_mover");
  if (ctx.totalFocusSessions >= 100) unlocked.push("century");
  if (ctx.sessionsToday >= 5) unlocked.push("lightning_round");

  const hour = ctx.endedAt.getHours();
  if (hour >= 22) unlocked.push("night_owl");
  if (hour < 6) unlocked.push("early_bird");

  return unlocked;
}

/** Count completed focus sessions that ended today. */
export function countSessionsToday(sessions: FocusSession[]): number {
  const today = toISODate(new Date());
  return sessions.filter(
    (s) =>
      s.mode === "focus" &&
      s.completed &&
      s.ended_at &&
      toISODate(new Date(s.ended_at)) === today
  ).length;
}
