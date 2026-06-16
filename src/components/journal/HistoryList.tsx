"use client";

import type { JournalEntry } from "@/lib/types/database";
import { MOOD_MAP } from "@/lib/constants/moods";
import { formatLongID } from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";

export function HistoryList({
  entries,
  activeDate,
  onSelect,
}: {
  entries: JournalEntry[];
  activeDate: string;
  onSelect: (date: string) => void;
}) {
  if (entries.length === 0) {
    return <p className="text-sm muted">Belum ada entri.</p>;
  }
  return (
    <ul className="flex flex-col gap-1">
      {entries.map((e) => {
        const preview = (e.journal_body || e.gratitude || e.reflection || "").slice(0, 60);
        return (
          <li key={e.id}>
            <button
              onClick={() => onSelect(e.date)}
              className={cn(
                "w-full text-left rounded-btn px-3 py-2 transition-colors",
                e.date === activeDate ? "bg-primary/10" : "hover:bg-base-600"
              )}
            >
              <div className="flex items-center gap-2">
                {e.mood && <span>{MOOD_MAP[e.mood].emoji}</span>}
                <span className="text-xs font-medium">{formatLongID(e.date)}</span>
              </div>
              {preview && <p className="text-xs muted truncate mt-0.5">{preview}</p>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
