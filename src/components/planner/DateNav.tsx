"use client";

import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { addDaysISO, formatLongID, isToday, todayISO } from "@/lib/utils/dates";
import { Button } from "@/components/ui/Button";

export function DateNav({
  date,
  onChange,
}: {
  date: string;
  onChange: (iso: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 mb-5">
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(addDaysISO(date, -1))}
          aria-label="Hari sebelumnya"
        >
          <ChevronLeft size={16} />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(addDaysISO(date, 1))}
          aria-label="Hari berikutnya"
        >
          <ChevronRight size={16} />
        </Button>
        <div className="ml-1">
          <p className="font-semibold leading-tight">{formatLongID(date)}</p>
          {!isToday(date) && (
            <button
              onClick={() => onChange(todayISO())}
              className="text-xs text-primary-fg hover:underline"
            >
              Kembali ke hari ini
            </button>
          )}
        </div>
      </div>

      <label className="relative inline-flex items-center cursor-pointer">
        <CalendarDays size={18} className="muted" />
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
