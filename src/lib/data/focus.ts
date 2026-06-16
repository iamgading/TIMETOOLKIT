import type { SupabaseClient } from "@supabase/supabase-js";
import type { CompletedSession } from "@/lib/store/timerStore";
import type { FocusSession, Streak } from "@/lib/types/database";
import { advanceStreak } from "@/lib/utils/streaks";
import { evaluateBadges, BADGE_MAP } from "@/lib/utils/badges";
import { toISODate } from "@/lib/utils/dates";

export interface RecordResult {
  newBadges: string[];
}

/**
 * Persist a completed session. For focus sessions, also advance the focus
 * streak and unlock any newly earned badges. Returns labels of new badges.
 */
export async function recordSession(
  supabase: SupabaseClient,
  userId: string,
  session: CompletedSession
): Promise<RecordResult> {
  await supabase.from("focus_sessions").insert({
    user_id: userId,
    started_at: session.startedAt,
    ended_at: session.endedAt,
    duration_minutes: session.durationMin,
    mode: session.mode,
    label: session.label,
    completed: true,
  });

  if (session.mode !== "focus") return { newBadges: [] };

  const endedDate = toISODate(new Date(session.endedAt));

  // --- Streak ---
  const { data: streakRow } = await supabase
    .from("streaks")
    .select("*")
    .eq("user_id", userId)
    .eq("type", "focus")
    .maybeSingle();

  const next = advanceStreak(streakRow as Streak | null, endedDate);
  await supabase.from("streaks").upsert(
    {
      user_id: userId,
      type: "focus",
      current_streak: next.current_streak,
      best_streak: next.best_streak,
      last_active_date: next.last_active_date,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,type" }
  );

  // --- Badges ---
  const { count: totalFocus } = await supabase
    .from("focus_sessions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("mode", "focus")
    .eq("completed", true);

  const { count: todayFocus } = await supabase
    .from("focus_sessions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("mode", "focus")
    .eq("completed", true)
    .gte("ended_at", `${endedDate}T00:00:00`)
    .lte("ended_at", `${endedDate}T23:59:59`);

  const earned = evaluateBadges({
    totalFocusSessions: totalFocus ?? 1,
    currentStreak: next.current_streak,
    sessionsToday: todayFocus ?? 1,
    endedAt: new Date(session.endedAt),
  });

  const { data: existing } = await supabase
    .from("badges")
    .select("badge_key")
    .eq("user_id", userId);

  const have = new Set((existing ?? []).map((b) => b.badge_key));
  const fresh = earned.filter((k) => !have.has(k));

  if (fresh.length) {
    await supabase
      .from("badges")
      .insert(fresh.map((badge_key) => ({ user_id: userId, badge_key })));
  }

  return { newBadges: fresh.map((k) => BADGE_MAP[k]?.name ?? k) };
}

export async function fetchSessionsSince(
  supabase: SupabaseClient,
  userId: string,
  sinceISO: string
): Promise<FocusSession[]> {
  const { data } = await supabase
    .from("focus_sessions")
    .select("*")
    .eq("user_id", userId)
    .gte("started_at", `${sinceISO}T00:00:00`)
    .order("started_at", { ascending: false });
  return (data as FocusSession[]) ?? [];
}
