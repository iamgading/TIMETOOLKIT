"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DateNav } from "@/components/planner/DateNav";
import { QuadrantCard } from "@/components/tasks/QuadrantCard";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useUser } from "@/lib/hooks/useUser";
import { todayISO } from "@/lib/utils/dates";
import { QUADRANTS } from "@/lib/constants/tasks";
import type { Quadrant, Task } from "@/lib/types/database";
import { cn } from "@/lib/utils/cn";

type Filter = "all" | "active" | "completed";

export default function TasksPage() {
  const { userId } = useUser();
  const toast = useToast();
  const [date, setDate] = useState(todayISO());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  const [text, setText] = useState("");
  const [quadrant, setQuadrant] = useState<Quadrant>("do");
  const [due, setDue] = useState("");

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await getSupabaseBrowser()
      .from("tasks")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .order("created_at", { ascending: true });
    setTasks((data as Task[]) ?? []);
    setLoading(false);
  }, [userId, date]);

  useEffect(() => {
    load();
  }, [load]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !text.trim()) return;
    const { data, error } = await getSupabaseBrowser()
      .from("tasks")
      .insert({
        user_id: userId,
        text: text.trim(),
        quadrant,
        date,
        due_date: due || null,
      })
      .select()
      .single();
    if (error || !data) {
      toast.error("Gagal menambah tugas.");
      return;
    }
    setTasks((cur) => [...cur, data as Task]);
    setText("");
    setDue("");
  }

  async function toggle(t: Task) {
    const completed = !t.completed;
    setTasks((cur) =>
      cur.map((x) =>
        x.id === t.id
          ? { ...x, completed, completed_at: completed ? new Date().toISOString() : null }
          : x
      )
    );
    const { error } = await getSupabaseBrowser()
      .from("tasks")
      .update({
        completed,
        completed_at: completed ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", t.id);
    if (error) {
      toast.error("Gagal memperbarui.");
      load();
    }
  }

  async function remove(t: Task) {
    setTasks((cur) => cur.filter((x) => x.id !== t.id));
    await getSupabaseBrowser().from("tasks").delete().eq("id", t.id);
  }

  const filtered = tasks.filter((t) =>
    filter === "active" ? !t.completed : filter === "completed" ? t.completed : true
  );

  const FILTERS: Filter[] = ["all", "active", "completed"];

  return (
    <div>
      <PageHeader title="Tasks" subtitle="Eisenhower priority matrix." />

      <DateNav date={date} onChange={setDate} />

      {/* Add form */}
      <Card className="mb-4">
        <form onSubmit={addTask} className="flex flex-col gap-2">
          <Input
            placeholder="Tugas baru…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex gap-2">
            <select
              value={quadrant}
              onChange={(e) => setQuadrant(e.target.value as Quadrant)}
              className="h-10 min-w-0 flex-1 rounded-btn bg-base-600 border border-line px-2 text-sm"
            >
              {QUADRANTS.map((q) => (
                <option key={q.key} value={q.key}>
                  {q.emoji} {q.title}
                </option>
              ))}
            </select>
            <Input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className="w-[8.5rem] shrink-0"
              aria-label="Due date"
            />
            <Button type="submit" className="shrink-0 px-3" aria-label="Tambah tugas">
              <Plus size={16} />
              <span className="hidden sm:inline">Add</span>
            </Button>
          </div>
        </form>
      </Card>

      {/* Filter */}
      <div className="flex gap-1.5 mb-4">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-pill px-4 h-9 text-xs capitalize transition-colors border",
              filter === f
                ? "bg-primary text-white border-primary"
                : "border-line text-slate-400 hover:text-slate-200"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {QUADRANTS.map((meta) => (
            <QuadrantCard
              key={meta.key}
              meta={meta}
              tasks={filtered.filter((t) => t.quadrant === meta.key)}
              onToggle={toggle}
              onDelete={remove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
