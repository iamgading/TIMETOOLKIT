"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Timer,
  ListTodo,
  NotebookPen,
  Flame,
  CheckCircle2,
  Target,
  BookOpen,
  Sparkles,
  Quote as QuoteIcon,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PrayerCountdown } from "@/components/dashboard/PrayerCountdown";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useUser } from "@/lib/hooks/useUser";
import { todayISO, formatLongID, blockStartTime } from "@/lib/utils/dates";
import { BLOCK_TYPE_META } from "@/lib/constants/plan";
import { techniqueOfTheDay } from "@/lib/constants/toolkit";
import { quoteOfTheDay } from "@/lib/constants/quotes";
import { fetchEntry, saveEntry, type JournalFields } from "@/lib/data/journal";
import type { JournalEntry, PlanBlock, Streak, Task } from "@/lib/types/database";
import { cn } from "@/lib/utils/cn";

export default function DashboardPage() {
  const { userId } = useUser();
  const today = todayISO();
  const [loading, setLoading] = useState(true);
  const [blocks, setBlocks] = useState<PlanBlock[]>([]);
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [focusToday, setFocusToday] = useState(0);
  const [tasksDoneToday, setTasksDoneToday] = useState(0);
  const [streak, setStreak] = useState(0);
  const [focusQuestion, setFocusQuestion] = useState("");
  const technique = techniqueOfTheDay(today);
  const quote = quoteOfTheDay(today);

  const load = useCallback(async () => {
    if (!userId) return;
    const supabase = getSupabaseBrowser();
    const [blocksRes, focusRes, tasksRes, streakRes, journalEntry] = await Promise.all([
      supabase.from("plan_blocks").select("*").eq("user_id", userId).eq("date", today).order("sort_order"),
      supabase
        .from("focus_sessions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("mode", "focus")
        .eq("completed", true)
        .gte("started_at", `${today}T00:00:00`),
      supabase
        .from("tasks")
        .select("*")
        .eq("user_id", userId)
        .eq("date", today),
      supabase.from("streaks").select("*").eq("user_id", userId).eq("type", "focus").maybeSingle(),
      fetchEntry(supabase, userId, today),
    ]);

    setBlocks((blocksRes.data as PlanBlock[]) ?? []);
    setFocusToday(focusRes.count ?? 0);
    const tasks = (tasksRes.data as Task[]) ?? [];
    setTasksDoneToday(tasks.filter((t) => t.completed).length);
    setStreak((streakRes.data as Streak)?.current_streak ?? 0);
    setEntry(journalEntry);
    setFocusQuestion(journalEntry?.focus_question ?? "");
    setLoading(false);
  }, [userId, today]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveFocusQuestion() {
    if (!userId) return;
    const fields: JournalFields = {
      focus_question: focusQuestion,
      journal_body: entry?.journal_body ?? "",
      mood: entry?.mood ?? null,
      gratitude: entry?.gratitude ?? "",
      reflection: entry?.reflection ?? "",
    };
    await saveEntry(getSupabaseBrowser(), userId, today, fields);
  }

  const prayers = blocks.filter((b) => b.type === "prayer");
  const journalWritten = !!(entry?.journal_body || entry?.gratitude || entry?.reflection);

  return (
    <div>
      <PageHeader title={formatLongID(today)} subtitle="Command center harianmu." />

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Link href="/focus">
          <Button>
            <Timer size={16} /> Start Focus
          </Button>
        </Link>
        <Link href="/tasks">
          <Button variant="secondary">
            <ListTodo size={16} /> Add Task
          </Button>
        </Link>
        <Link href="/journal">
          <Button variant="secondary">
            <NotebookPen size={16} /> Open Journal
          </Button>
        </Link>
      </div>

      {/* Quote of the day */}
      <Card className="mb-6 border-l-2 border-l-primary">
        <div className="flex gap-3">
          <QuoteIcon size={18} className="text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-[15px] leading-relaxed italic">&ldquo;{quote.text}&rdquo;</p>
            <p className="text-sm muted mt-1.5">— {quote.author}</p>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-40 sm:col-span-2" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Focus question */}
          <Card className="lg:col-span-2">
            <CardTitle>Apa 1 hal terpenting hari ini?</CardTitle>
            <Input
              value={focusQuestion}
              onChange={(e) => setFocusQuestion(e.target.value)}
              onBlur={saveFocusQuestion}
              placeholder="Tulis prioritas utamamu…"
            />
          </Card>

          {/* Prayer */}
          <Card>
            <CardTitle>Sholat Berikutnya</CardTitle>
            <PrayerCountdown prayers={prayers} />
          </Card>

          {/* Stats row */}
          <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard icon={<Target size={15} />} label="Fokus hari ini" value={focusToday} />
            <StatCard
              icon={<CheckCircle2 size={15} />}
              label="Task selesai"
              value={tasksDoneToday}
            />
            <StatCard icon={<Flame size={15} />} label="Streak fokus" value={streak} />
            <Card className="p-3">
              <div className="flex items-center gap-1.5 muted text-xs mb-1">
                <BookOpen size={15} /> Jurnal
              </div>
              <Badge tone={journalWritten ? "success" : "neutral"}>
                {journalWritten ? "Sudah ditulis" : "Belum"}
              </Badge>
            </Card>
          </div>

          {/* Schedule */}
          <Card className="lg:col-span-2">
            <CardTitle>Jadwal Hari Ini</CardTitle>
            {blocks.length === 0 ? (
              <p className="text-sm muted">
                Belum ada rencana.{" "}
                <Link href="/planner" className="text-primary-fg hover:underline">
                  Buka Planner →
                </Link>
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {[...blocks]
                  .sort((a, b) =>
                    blockStartTime(a.time_range).localeCompare(blockStartTime(b.time_range))
                  )
                  .map((b) => {
                    const meta = BLOCK_TYPE_META[b.type];
                    return (
                      <li
                        key={b.id}
                        className={cn(
                          "flex items-center gap-3 surface-inset border-l-2 pl-3 pr-3 py-2",
                          meta.border,
                          b.completed && "opacity-50"
                        )}
                      >
                        <span className="num text-xs muted w-24 shrink-0">{b.time_range}</span>
                        <span className={cn("text-sm flex-1 truncate", b.completed && "line-through")}>
                          {b.label}
                        </span>
                        {b.completed && <CheckCircle2 size={15} className="text-success shrink-0" />}
                      </li>
                    );
                  })}
              </ul>
            )}
          </Card>

          {/* Technique of the day */}
          <Card>
            <CardTitle>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles size={14} /> Teknik Hari Ini
              </span>
            </CardTitle>
            <h3 className="font-semibold">{technique.title}</h3>
            <p className="text-sm muted mt-1">{technique.description}</p>
            <Link
              href="/toolkit"
              className="inline-block mt-3 text-sm text-primary-fg hover:underline"
            >
              Lihat semua teknik →
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}

function StatCard({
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
