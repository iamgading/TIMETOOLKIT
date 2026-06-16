"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { Heatmap } from "@/components/stats/Heatmap";
import { WeekdayBar, CompletionLine, MoodPie } from "@/components/stats/Charts";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useUser } from "@/lib/hooks/useUser";
import { addDaysISO, toISODate, todayISO, formatShortID } from "@/lib/utils/dates";
import { MOODS } from "@/lib/constants/moods";
import { QUADRANTS } from "@/lib/constants/tasks";
import type {
  FocusSession,
  JournalEntry,
  PlanBlock,
  Streak,
  Task,
} from "@/lib/types/database";

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export default function StatsPage() {
  const { userId } = useUser();
  const [loading, setLoading] = useState(true);

  const [heatCounts, setHeatCounts] = useState<Record<string, number>>({});
  const [weekday, setWeekday] = useState<{ day: string; sessions: number }[]>([]);
  const [completion, setCompletion] = useState<{ date: string; pct: number }[]>([]);
  const [moodData, setMoodData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [metrics, setMetrics] = useState({
    totalSessions: 0,
    totalHours: 0,
    dailyAvg: 0,
    bestFocusStreak: 0,
    journalStreak: 0,
    avgCompletion: 0,
    tasksWeek: 0,
  });
  const [quadrantRates, setQuadrantRates] = useState<Record<string, { done: number; total: number }>>({});

  const load = useCallback(async () => {
    if (!userId) return;
    const supabase = getSupabaseBrowser();
    const today = todayISO();
    const since90 = addDaysISO(today, -90);
    const since30 = addDaysISO(today, -30);
    const since7 = addDaysISO(today, -7);

    const [focusRes, blocksRes, journalRes, tasksRes, streakRes] = await Promise.all([
      supabase
        .from("focus_sessions")
        .select("*")
        .eq("user_id", userId)
        .eq("mode", "focus")
        .eq("completed", true)
        .gte("started_at", `${since90}T00:00:00`),
      supabase
        .from("plan_blocks")
        .select("*")
        .eq("user_id", userId)
        .gte("date", since30),
      supabase.from("journal_entries").select("*").eq("user_id", userId),
      supabase.from("tasks").select("*").eq("user_id", userId).gte("date", since30),
      supabase.from("streaks").select("*").eq("user_id", userId),
    ]);

    const sessions = (focusRes.data as FocusSession[]) ?? [];
    const blocks = (blocksRes.data as PlanBlock[]) ?? [];
    const journals = (journalRes.data as JournalEntry[]) ?? [];
    const tasks = (tasksRes.data as Task[]) ?? [];
    const streaks = (streakRes.data as Streak[]) ?? [];

    // Heatmap + weekday
    const counts: Record<string, number> = {};
    const dow = [0, 0, 0, 0, 0, 0, 0];
    let totalMinutes = 0;
    sessions.forEach((s) => {
      const iso = toISODate(new Date(s.started_at));
      counts[iso] = (counts[iso] ?? 0) + 1;
      const d = (new Date(s.started_at).getDay() + 6) % 7;
      dow[d] += 1;
      totalMinutes += s.duration_minutes;
    });
    setHeatCounts(counts);
    setWeekday(WEEKDAYS.map((day, i) => ({ day, sessions: dow[i] })));

    // Completion line (last 30 days, only days with blocks)
    const byDate: Record<string, { done: number; total: number }> = {};
    blocks.forEach((b) => {
      byDate[b.date] = byDate[b.date] ?? { done: 0, total: 0 };
      byDate[b.date].total += 1;
      if (b.completed) byDate[b.date].done += 1;
    });
    const line: { date: string; pct: number }[] = [];
    let pctSum = 0;
    let dayCount = 0;
    for (let i = 30; i >= 0; i--) {
      const iso = addDaysISO(today, -i);
      const rec = byDate[iso];
      if (rec && rec.total > 0) {
        const pct = Math.round((rec.done / rec.total) * 100);
        line.push({ date: formatShortID(iso), pct });
        pctSum += pct;
        dayCount += 1;
      }
    }
    setCompletion(line);

    // Mood pie
    const moodCount: Record<string, number> = {};
    journals.forEach((j) => {
      if (j.mood) moodCount[j.mood] = (moodCount[j.mood] ?? 0) + 1;
    });
    setMoodData(
      MOODS.filter((m) => moodCount[m.key]).map((m) => ({
        name: `${m.emoji} ${m.label}`,
        value: moodCount[m.key],
        color: m.color,
      }))
    );

    // Quadrant rates
    const qr: Record<string, { done: number; total: number }> = {};
    QUADRANTS.forEach((q) => (qr[q.key] = { done: 0, total: 0 }));
    tasks.forEach((t) => {
      qr[t.quadrant].total += 1;
      if (t.completed) qr[t.quadrant].done += 1;
    });
    setQuadrantRates(qr);

    // Metrics
    const distinctDays = Object.keys(counts).length;
    setMetrics({
      totalSessions: sessions.length,
      totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      dailyAvg: distinctDays ? Math.round((sessions.length / distinctDays) * 10) / 10 : 0,
      bestFocusStreak: streaks.find((s) => s.type === "focus")?.best_streak ?? 0,
      journalStreak: streaks.find((s) => s.type === "journal")?.current_streak ?? 0,
      avgCompletion: dayCount ? Math.round(pctSum / dayCount) : 0,
      tasksWeek: tasks.filter((t) => t.completed && t.date >= since7).length,
    });

    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div>
        <PageHeader title="Stats" subtitle="Pola & progresmu." />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Stats" subtitle="Pola & progresmu." />

      {/* Metric tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Metric label="Total sesi (90h)" value={metrics.totalSessions} />
        <Metric label="Total jam" value={metrics.totalHours} />
        <Metric label="Rata-rata/hari" value={metrics.dailyAvg} />
        <Metric label="Best streak" value={metrics.bestFocusStreak} />
        <Metric label="Streak jurnal" value={metrics.journalStreak} />
        <Metric label="Avg plan (%)" value={metrics.avgCompletion} suffix="%" />
        <Metric label="Task selesai (7h)" value={metrics.tasksWeek} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardTitle>Aktivitas Fokus (90 hari)</CardTitle>
          <Heatmap counts={heatCounts} />
        </Card>

        <Card>
          <CardTitle>Sesi per Hari (Minggu)</CardTitle>
          <WeekdayBar data={weekday} />
        </Card>

        <Card>
          <CardTitle>Distribusi Mood</CardTitle>
          <MoodPie data={moodData} />
        </Card>

        <Card className="lg:col-span-2">
          <CardTitle>Penyelesaian Rencana (30 hari)</CardTitle>
          {completion.length === 0 ? (
            <p className="text-sm muted py-8 text-center">Belum ada data rencana.</p>
          ) : (
            <CompletionLine data={completion} />
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardTitle>Penyelesaian per Kuadran (30 hari)</CardTitle>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {QUADRANTS.map((q) => {
              const r = quadrantRates[q.key] ?? { done: 0, total: 0 };
              const pct = r.total ? Math.round((r.done / r.total) * 100) : 0;
              return (
                <div key={q.key} className="surface-inset p-3">
                  <p className="text-xs muted mb-1">
                    {q.emoji} {q.title}
                  </p>
                  <p className="num text-xl font-semibold">{pct}%</p>
                  <p className="text-xs muted num">
                    {r.done}/{r.total}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  suffix,
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  return (
    <Card className="p-3">
      <p className="text-xs muted mb-1">{label}</p>
      <p className="num text-2xl font-semibold">
        {value}
        {suffix}
      </p>
    </Card>
  );
}
