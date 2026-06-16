"use client";

import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { addDaysISO, formatLongID, isToday, todayISO } from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";

const ICON_BTN =
  "h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-btn bg-base-600 border border-line text-slate-300 hover:bg-base-500 active:scale-95 transition";

export function DateNav({
  date,
  onChange,
}: {
  date: string;
  onChange: (iso: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <button
        className={ICON_BTN}
        onClick={() => onChange(addDaysISO(date, -1))}
        aria-label="Hari sebelumnya"
      >
        <ChevronLeft size={18} />
      </button>

      <div className="min-w-0 flex-1 text-center sm:text-left">
        <p className="font-semibold leading-tight truncate text-sm sm:text-base">
          {formatLongID(date)}
        </p>
        {!isToday(date) && (
          <button
            onClick={() => onChange(todayISO())}
            className="text-xs text-primary-fg hover:underline"
          >
            Kembali ke hari ini
          </button>
        )}
      </div>

      <button
        className={ICON_BTN}
        onClick={() => onChange(addDaysISO(date, 1))}
        aria-label="Hari berikutnya"
      >
        <ChevronRight size={18} />
      </button>

      <label className={cn(ICON_BTN, "relative cursor-pointer")}>
        <CalendarDays size={18} />
        <input
          type="date"
          value={date}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="absolute inset-0 opacity-0 cursor-pointer"
          aria-label="Pilih tanggal"
        />
      </label>
    </div>
  );
}
