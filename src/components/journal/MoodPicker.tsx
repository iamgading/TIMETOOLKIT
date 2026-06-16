"use client";

import { MOODS } from "@/lib/constants/moods";
import type { Mood } from "@/lib/types/database";
import { cn } from "@/lib/utils/cn";

export function MoodPicker({
  value,
  onChange,
}: {
  value: Mood | null;
  onChange: (m: Mood) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {MOODS.map((m) => (
        <button
          key={m.key}
          type="button"
          onClick={() => onChange(m.key)}
          title={m.label}
          className={cn(
            "h-10 w-10 rounded-btn border text-lg transition-colors",
            value === m.key
              ? "border-primary bg-primary/10"
              : "border-line hover:border-slate-500"
          )}
        >
          {m.emoji}
        </button>
      ))}
    </div>
  );
}
