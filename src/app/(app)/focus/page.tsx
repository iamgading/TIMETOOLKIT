"use client";

import { useCallback, useEffect, useState } from "react";
import { Flame, Trophy, Target } from "lucide-react";
import { Timer } from "@/components/focus/Timer";
import { SessionHistory } from "@/components/focus/SessionHistory";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useUser } from "@/lib/hooks/useUser";
import { todayISO, startOfWeekISO } from "@/lib/utils/dates";
import { BADGES } from "@/lib/utils/badges";
import type { FocusSession, Streak, Profile } from "@/lib/types/database";

export default function FocusPage() {
  const { userId } = useUser();
  const [loading, setLoading] = useState(true);
  const [todaySessions, setTodaySessions] = useState<FocusSession[]>([]);
  const [weekFocusCount, setWeekFocusCount] = useState(0);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [goal, setGoal] = useState(20);
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    if (!userId) return;
    const supabase = getSupabaseBrowser();
    const today = todayISO();
    const weekStart = startOfWeekISO();

    const [todayRes, weekRes, streakRes, profileRes, badgeRes] = await Promise.all([
      supabase
        .from("focus_sessions")
        .select("*")
        .eq("user_id", userId)
        .gte("started_at", `${today}T00:00:00`)
        .order("started_at", { ascending: false }),
      supabase
        .from("focus_sessions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("mode", "focus")
        .eq("completed", true)
        .gte("started_at", `${weekStart}T00:00:00`),
      supabase.from("streaks").select("*").eq("user_id", userId).eq("type", "focus").maybeSingle(),
      supabase.from("profiles").select("weekly_focus_goal").eq("id", userId).maybeSingle(),
      supabase.from("badges").select("badge_key").eq("user_id", userId),
    ]);

    setTodaySessions((todayRes.data as FocusSession[]) ?? []);
    setWeekFocusCount(weekRes.count ?? 0);
    setStreak((streakRes.data as Streak) ?? null);
    setGoal((profileRes.data as Pick<Profile, "weekly_focus_goal">)?.weekly_focus_goal ?? 20);
    setUnlocked(new Set((badgeRes.data ?? []).map((b) => b.badge_key)));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const focusToday = todaySessions.filter((s) => s.mode === "focus" && s.completed).length;
  const goalPct = goal > 0 ? Math.min(100, Math.round((weekFocusCount / goal) * 100)) : 0;

  return (
    <div>
      <PageHeader title="Focus" subtitle="Kerja dalam interval. Istirahat dengan sengaja." />

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <Card className="flex items-center justify-center py-8">
          <Timer onLogged={load} />
        </Card>

        <div className="flex flex-col gap-4">
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3">
            <Stat icon={<Target size={15} />} label="Hari ini" value={focusToday} />
            <Stat
              icon={<Flame size={15} />}
              label="Streak"
              value={streak?.current_streak ?? 0}
            />
            <Stat
              icon={<Trophy size={15} />}
              label="Best"
              value={streak?.best_streak ?? 0}
            />
          </div>

          {/* Weekly target */}
          <Card>
            <CardTitle>Target Mingguan</CardTitle>
            <div className="flex items-end justify-between mb-2">
              <span className="num text-2xl font-semibold">
                {weekFocusCount}
                <span className="text-base muted">/{goal}</span>
              </span>
              <span className="text-sm muted num">{goalPct}%</span>
            </div>
            <div className="h-2 rounded-pill bg-base-600 overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </Card>

          {/* Badges */}
          <Card>
            <CardTitle>Badges</CardTitle>
            <div className="flex flex-wrap gap-2">
              {BADGES.map((b) => {
                const has = unlocked.has(b.key);
                return (
                  <div
                    key={b.key}
                    title={`${b.name} — ${b.description}`}
                    className={
                      "flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs border " +
                      (has
                        ? "border-primary/40 bg-primary/10"
                        : "border-line opacity-40 grayscale")
                    }
                  >
                    <span>{b.emoji}</span>
                    <span>{b.name}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Today's sessions */}
      <Card className="mt-6">
        <CardTitle>Sesi Hari Ini</CardTitle>
        {loading ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : (
          <SessionHistory sessions={todaySessions} />
        )}
      </Card>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <Card className="p-3">
      <div className="flex items-center gap-1.5 muted text-xs mb-1">
        {icon}
        {label}
      </div>
      <span className="num text-2xl font-semibold">{value}</span>
    </Card>
  );
}
