"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, LayoutTemplate, CopyPlus, CalendarDays } from "lucide-react";
import Link from "next/link";
import { DateNav } from "@/components/planner/DateNav";
import { BlockItem } from "@/components/planner/BlockItem";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState, Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useUser } from "@/lib/hooks/useUser";
import { todayISO, addDaysISO } from "@/lib/utils/dates";
import {
  fetchBlocks,
  applyTemplate,
  copyDay,
  nextSortOrder,
  sortByTime,
} from "@/lib/data/planner";
import type { BlockType, PlanBlock } from "@/lib/types/database";

const TYPES: BlockType[] = ["prayer", "focus", "work", "rest", "custom"];

export default function PlannerPage() {
  const { userId } = useUser();
  const toast = useToast();
  const [date, setDate] = useState(todayISO());
  const [blocks, setBlocks] = useState<PlanBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // add-form state
  const [time, setTime] = useState("");
  const [label, setLabel] = useState("");
  const [type, setType] = useState<BlockType>("focus");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const data = await fetchBlocks(getSupabaseBrowser(), userId, date);
    setBlocks(data);
    setLoading(false);
  }, [userId, date]);

  useEffect(() => {
    load();
  }, [load]);

  const done = blocks.filter((b) => b.completed).length;
  const pct = blocks.length ? Math.round((done / blocks.length) * 100) : 0;

  async function toggle(b: PlanBlock) {
    const next = !b.completed;
    setBlocks((cur) => cur.map((x) => (x.id === b.id ? { ...x, completed: next } : x)));
    const { error } = await getSupabaseBrowser()
      .from("plan_blocks")
      .update({ completed: next, updated_at: new Date().toISOString() })
      .eq("id", b.id);
    if (error) {
      setBlocks((cur) => cur.map((x) => (x.id === b.id ? { ...x, completed: !next } : x)));
      toast.error("Gagal memperbarui.");
    }
  }

  async function remove(b: PlanBlock) {
    setBlocks((cur) => cur.filter((x) => x.id !== b.id));
    const { error } = await getSupabaseBrowser().from("plan_blocks").delete().eq("id", b.id);
    if (error) toast.error("Gagal menghapus.");
  }

  async function addBlock(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !time.trim() || !label.trim()) return;
    const { data, error } = await getSupabaseBrowser()
      .from("plan_blocks")
      .insert({
        user_id: userId,
        date,
        time_range: time.trim(),
        label: label.trim(),
        type,
        note: note.trim() || null,
        sort_order: nextSortOrder(blocks),
      })
      .select()
      .single();
    if (error || !data) {
      toast.error("Gagal menambah blok.");
      return;
    }
    setBlocks((cur) => sortByTime([...cur, data as PlanBlock]));
    setTime("");
    setLabel("");
    setNote("");
    setAdding(false);
  }

  async function loadDefault() {
    if (!userId) return;
    const data = await applyTemplate(getSupabaseBrowser(), userId, date);
    setBlocks(data);
    toast.success("Template default dimuat.");
  }

  async function copyYesterday() {
    if (!userId) return;
    const data = await copyDay(getSupabaseBrowser(), userId, addDaysISO(date, -1), date);
    if (data.length === 0) {
      toast.error("Tidak ada rencana kemarin untuk disalin.");
      return;
    }
    setBlocks(sortByTime(data));
    toast.success("Disalin dari kemarin.");
  }

  return (
    <div>
      <PageHeader
        title="Planner"
        subtitle="Time-block harianmu."
        action={
          <Link href="/planner/templates">
            <Button variant="secondary" size="sm">
              <LayoutTemplate size={15} /> Templates
            </Button>
          </Link>
        }
      />

      <DateNav date={date} onChange={setDate} />

      {/* Progress */}
      {blocks.length > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="muted">
              {done} dari {blocks.length} blok selesai
            </span>
            <span className="num muted">{pct}%</span>
          </div>
          <div className="h-2 rounded-pill bg-base-600 overflow-hidden">
            <div className="h-full bg-success transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : blocks.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={24} />}
          title="Belum ada rencana untuk hari ini"
          hint="Muat template default atau salin dari kemarin untuk mulai."
          action={
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={loadDefault}>
                <LayoutTemplate size={15} /> Muat template default
              </Button>
              <Button size="sm" variant="secondary" onClick={copyYesterday}>
                <CopyPlus size={15} /> Salin kemarin
              </Button>
            </div>
          }
        />
      ) : (
        <div className="flex flex-col gap-2">
          {blocks.map((b) => (
            <BlockItem key={b.id} block={b} onToggle={toggle} onDelete={remove} />
          ))}
        </div>
      )}

      {/* Add block */}
      <div className="mt-4">
        {adding ? (
          <Card>
            <form onSubmit={addBlock} className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder='Jam (mis. "13:00 – 15:00")'
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                />
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as BlockType)}
                  className="h-10 rounded-btn bg-base-600 border border-line px-3 text-sm capitalize"
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                placeholder="Label (mis. Deep Work Block)"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                required
              />
              <Input
                placeholder="Catatan (opsional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="flex gap-2">
                <Button type="submit" size="sm">
                  Tambah
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>
                  Batal
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <Button variant="secondary" onClick={() => setAdding(true)}>
            <Plus size={16} /> Tambah blok
          </Button>
        )}
      </div>
    </div>
  );
}
