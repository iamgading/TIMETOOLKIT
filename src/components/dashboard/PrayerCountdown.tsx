"use client";

import { useEffect, useState } from "react";
import { Sunrise } from "lucide-react";
import type { PlanBlock } from "@/lib/types/database";
import { blockStartTime } from "@/lib/utils/dates";

interface Upcoming {
  label: string;
  time: string;
  minutesAway: number;
}

function computeNext(prayers: PlanBlock[]): Upcoming | null {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const parsed = prayers
    .map((p) => {
      const t = blockStartTime(p.time_range);
      const [h, m] = t.split(":").map(Number);
      return { label: p.label, time: t, mins: h * 60 + m };
    })
    .filter((p) => !Number.isNaN(p.mins))
    .sort((a, b) => a.mins - b.mins);

  const next = parsed.find((p) => p.mins >= nowMin) ?? parsed[0];
  if (!next) return null;
  let away = next.mins - nowMin;
  if (away < 0) away += 24 * 60; // wraps to tomorrow's first prayer
  return { label: next.label, time: next.time, minutesAway: away };
}

export function PrayerCountdown({ prayers }: { prayers: PlanBlock[] }) {
  const [next, setNext] = useState<Upcoming | null>(null);

  useEffect(() => {
    setNext(computeNext(prayers));
    const id = setInterval(() => setNext(computeNext(prayers)), 30000);
    return () => clearInterval(id);
  }, [prayers]);

  if (!next) {
    return (
      <p className="text-sm muted">
        Tambah blok bertipe <span className="text-slate-300">prayer</span> di Planner untuk
        melihat jadwal.
      </p>
    );
  }

  const h = Math.floor(next.minutesAway / 60);
  const m = next.minutesAway % 60;

  return (
    <div className="flex items-center gap-3">
      <div className="h-10 w-10 rounded-btn bg-success/15 flex items-center justify-center text-success shrink-0">
        <Sunrise size={20} />
      </div>
      <div>
        <p className="font-medium">{next.label}</p>
        <p className="text-sm muted">
          <span className="num">{next.time}</span> · dalam{" "}
          <span className="num">
            {h > 0 ? `${h}j ` : ""}
            {m}m
          </span>
        </p>
      </div>
    </div>
  );
}
