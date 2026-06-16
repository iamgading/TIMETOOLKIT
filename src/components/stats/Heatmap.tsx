"use client";

import { addDaysISO, formatLongID, todayISO } from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";

const DAYS = 91; // ~13 weeks

function level(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

const LEVEL_BG = [
  "bg-base-600",
  "bg-primary/30",
  "bg-primary/50",
  "bg-primary/75",
  "bg-primary",
];

export function Heatmap({ counts }: { counts: Record<string, number> }) {
  const today = todayISO();
  // Build a grid ending today, aligned so columns are weeks (Mon-Sun).
  const start = addDaysISO(today, -(DAYS - 1));
  const days: string[] = [];
  for (let i = 0; i < DAYS; i++) days.push(addDaysISO(start, i));

  // pad front so the first column starts on Monday
  const firstDow = (new Date(start).getDay() + 6) % 7; // 0 = Mon
  const cells: (string | null)[] = [...Array(firstDow).fill(null), ...days];
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-fit">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((iso, di) => (
              <div
                key={di}
                title={iso ? `${formatLongID(iso)} · ${counts[iso] ?? 0} sesi` : ""}
                className={cn(
                  "h-3 w-3 rounded-sm",
                  iso ? LEVEL_BG[level(counts[iso] ?? 0)] : "bg-transparent"
                )}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 mt-3 text-xs muted">
        <span>Less</span>
        {LEVEL_BG.map((bg, i) => (
          <span key={i} className={cn("h-3 w-3 rounded-sm", bg)} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
