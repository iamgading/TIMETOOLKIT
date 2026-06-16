"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Star, CalendarPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { EmptyState, Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useUser } from "@/lib/hooks/useUser";
import { DEFAULT_PLAN_TEMPLATE } from "@/lib/constants/plan";
import { applyTemplate, fetchBlocks } from "@/lib/data/planner";
import { todayISO } from "@/lib/utils/dates";
import type { PlanTemplate } from "@/lib/types/database";

export default function TemplatesPage() {
  const { userId } = useUser();
  const toast = useToast();
  const [templates, setTemplates] = useState<PlanTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");

  const load = useCallback(async () => {
    if (!userId) return;
    const { data } = await getSupabaseBrowser()
      .from("plan_templates")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });
    setTemplates((data as PlanTemplate[]) ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  async function createFromDefault(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !name.trim()) return;
    const { data, error } = await getSupabaseBrowser()
      .from("plan_templates")
      .insert({ user_id: userId, name: name.trim(), blocks: DEFAULT_PLAN_TEMPLATE })
      .select()
      .single();
    if (error || !data) {
      toast.error("Gagal membuat template.");
      return;
    }
    setTemplates((cur) => [...cur, data as PlanTemplate]);
    setName("");
    toast.success("Template dibuat.");
  }

  async function saveTodayAsTemplate() {
    if (!userId) return;
    const blocks = await fetchBlocks(getSupabaseBrowser(), userId, todayISO());
    if (blocks.length === 0) {
      toast.error("Tidak ada blok hari ini untuk disimpan.");
      return;
    }
    const tplName = `Hari ini (${todayISO()})`;
    const { data, error } = await getSupabaseBrowser()
      .from("plan_templates")
      .insert({
        user_id: userId,
        name: tplName,
        blocks: blocks.map((b) => ({
          time_range: b.time_range,
          label: b.label,
          type: b.type,
          note: b.note,
        })),
      })
      .select()
      .single();
    if (error || !data) {
      toast.error("Gagal menyimpan.");
      return;
    }
    setTemplates((cur) => [...cur, data as PlanTemplate]);
    toast.success("Rencana hari ini disimpan sebagai template.");
  }

  async function apply(tpl: PlanTemplate) {
    if (!userId) return;
    const existing = await fetchBlocks(getSupabaseBrowser(), userId, todayISO());
    if (existing.length > 0) {
      toast.error("Hari ini sudah punya rencana. Hapus dulu di Planner.");
      return;
    }
    await applyTemplate(getSupabaseBrowser(), userId, todayISO(), tpl.blocks);
    toast.success(`"${tpl.name}" diterapkan ke hari ini.`);
  }

  async function setDefault(tpl: PlanTemplate) {
    if (!userId) return;
    const supabase = getSupabaseBrowser();
    await supabase.from("plan_templates").update({ is_default: false }).eq("user_id", userId);
    await supabase.from("plan_templates").update({ is_default: true }).eq("id", tpl.id);
    setTemplates((cur) => cur.map((t) => ({ ...t, is_default: t.id === tpl.id })));
    toast.success("Template default diperbarui.");
  }

  async function remove(tpl: PlanTemplate) {
    setTemplates((cur) => cur.filter((t) => t.id !== tpl.id));
    await getSupabaseBrowser().from("plan_templates").delete().eq("id", tpl.id);
  }

  return (
    <div>
      <Link
        href="/planner"
        className="inline-flex items-center gap-1 text-sm muted hover:text-slate-200 mb-3"
      >
        <ArrowLeft size={15} /> Planner
      </Link>

      <PageHeader
        title="Templates"
        subtitle="Simpan & terapkan jadwal yang berulang."
        action={
          <Button variant="secondary" size="sm" onClick={saveTodayAsTemplate}>
            <Plus size={15} /> Simpan hari ini
          </Button>
        }
      />

      <Card className="mb-5">
        <form onSubmit={createFromDefault} className="flex gap-2">
          <Input
            placeholder="Nama template (mis. Weekday, Exam Day)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" className="shrink-0">
            <Plus size={16} /> Buat dari default
          </Button>
        </form>
      </Card>

      {loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : templates.length === 0 ? (
        <EmptyState
          icon={<CalendarPlus size={24} />}
          title="Belum ada template"
          hint="Buat dari template default, atau simpan rencana hari ini."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {templates.map((tpl) => (
            <Card key={tpl.id}>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{tpl.name}</h3>
                  {tpl.is_default && <Badge tone="primary">Default</Badge>}
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" onClick={() => apply(tpl)}>
                    <CalendarPlus size={14} /> Terapkan
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDefault(tpl)}
                    aria-label="Set default"
                  >
                    <Star size={15} className={tpl.is_default ? "text-warning" : ""} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => remove(tpl)}
                    aria-label="Hapus"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
              <p className="text-xs muted num">{tpl.blocks.length} blok</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
