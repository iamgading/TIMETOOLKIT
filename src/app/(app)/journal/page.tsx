"use client";

import { useCallback, useEffect, useState } from "react";
import { History } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DateNav } from "@/components/planner/DateNav";
import { Editor } from "@/components/journal/Editor";
import { HistoryList } from "@/components/journal/HistoryList";
import { Card, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useUser } from "@/lib/hooks/useUser";
import { todayISO } from "@/lib/utils/dates";
import {
  fetchEntry,
  saveEntry,
  fetchRecentEntries,
  type JournalFields,
} from "@/lib/data/journal";
import type { JournalEntry } from "@/lib/types/database";

function toFields(e: JournalEntry | null): JournalFields {
  return {
    focus_question: e?.focus_question ?? "",
    journal_body: e?.journal_body ?? "",
    mood: e?.mood ?? null,
    gratitude: e?.gratitude ?? "",
    reflection: e?.reflection ?? "",
  };
}

export default function JournalPage() {
  const { userId } = useUser();
  const [date, setDate] = useState(todayISO());
  const [initial, setInitial] = useState<JournalFields | null>(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<JournalEntry[]>([]);

  const loadEntry = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const e = await fetchEntry(getSupabaseBrowser(), userId, date);
    setInitial(toFields(e));
    setLoading(false);
  }, [userId, date]);

  const loadHistory = useCallback(async () => {
    if (!userId) return;
    const list = await fetchRecentEntries(getSupabaseBrowser(), userId, 30);
    setHistory(list);
  }, [userId]);

  useEffect(() => {
    loadEntry();
  }, [loadEntry]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleSave(fields: JournalFields) {
    if (!userId) return;
    await saveEntry(getSupabaseBrowser(), userId, date, fields);
    loadHistory();
  }

  return (
    <div>
      <PageHeader title="Journal" subtitle="Satu entri per hari. Refleksi singkat." />

      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        <div>
          <DateNav date={date} onChange={setDate} />
          {loading ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-10" />
              <Skeleton className="h-48" />
              <Skeleton className="h-24" />
            </div>
          ) : (
            <Editor dateKey={date} initial={initial} onSave={handleSave} />
          )}
        </div>

        <Card className="h-fit lg:sticky lg:top-5">
          <CardTitle>
            <span className="inline-flex items-center gap-1.5">
              <History size={14} /> Riwayat
            </span>
          </CardTitle>
          <HistoryList entries={history} activeDate={date} onSelect={setDate} />
        </Card>
      </div>
    </div>
  );
}
