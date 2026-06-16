"use client";

import { useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, SkipForward, Bell } from "lucide-react";
import { useTimerStore } from "@/lib/store/timerStore";
import { TimerRing } from "./TimerRing";
import { SessionDots } from "./SessionDots";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";
import { playChime, notify, ensureNotificationPermission } from "@/lib/utils/sound";
import { formatClock } from "@/lib/utils/dates";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { recordSession } from "@/lib/data/focus";
import { useUser } from "@/lib/hooks/useUser";
import { useToast } from "@/components/ui/Toast";
import type { FocusMode } from "@/lib/types/database";

const MODE_LABEL: Record<FocusMode, string> = {
  focus: "Focus",
  short_break: "Short Break",
  long_break: "Long Break",
};

const FOCUS_PRESETS = [25, 30, 45, 60, 90];

export function Timer({ onLogged }: { onLogged?: () => void }) {
  const s = useTimerStore();
  const { userId } = useUser();
  const toast = useToast();
  const busy = useRef(false);

  // Drive the clock.
  useEffect(() => {
    if (s.status !== "running") return;
    const id = setInterval(() => useTimerStore.getState().tick(), 250);
    return () => clearInterval(id);
  }, [s.status]);

  // Tab title shows remaining time while running.
  useEffect(() => {
    if (s.status === "running") {
      document.title = `${formatClock(s.remainingSec)} · ${MODE_LABEL[s.mode]}`;
    } else {
      document.title = "Time Toolkit";
    }
    return () => {
      document.title = "Time Toolkit";
    };
  }, [s.remainingSec, s.status, s.mode]);

  // Handle a completed session.
  useEffect(() => {
    if (!s.pending) return;
    const pending = s.pending;
    s.clearPending();

    playChime();
    notify(
      pending.mode === "focus" ? "Focus selesai!" : "Break selesai!",
      pending.mode === "focus" ? "Waktunya istirahat." : "Kembali fokus."
    );

    if (pending.mode === "focus") {
      toast.success("Sesi fokus tercatat 🎯");
    }

    if (userId && !busy.current) {
      busy.current = true;
      const supabase = getSupabaseBrowser();
      recordSession(supabase, userId, pending)
        .then((res) => {
          res.newBadges.forEach((b) => toast.toast(`Badge baru: ${b}!`, "success"));
          onLogged?.();
        })
        .catch(() => toast.error("Gagal menyimpan sesi."))
        .finally(() => {
          busy.current = false;
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.pending]);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Mode tabs */}
      <div className="flex gap-1 rounded-pill bg-base-700 border border-line p-1">
        {(["focus", "short_break", "long_break"] as FocusMode[]).map((m) => (
          <button
            key={m}
            onClick={() => s.setMode(m)}
            className={cn(
              "rounded-pill px-4 h-9 text-sm transition-colors",
              s.mode === m
                ? "bg-primary text-white"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            {MODE_LABEL[m]}
          </button>
        ))}
      </div>

      <TimerRing
        remainingSec={s.remainingSec}
        durationSec={s.durationSec}
        mode={s.mode}
        label={MODE_LABEL[s.mode]}
      />

      <SessionDots completed={s.focusCountInCycle} total={s.settings.cyclesBeforeLong} />

      {/* Controls */}
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="lg" onClick={s.reset} aria-label="Reset">
          <RotateCcw size={18} />
        </Button>
        {s.status === "running" ? (
          <Button size="lg" className="w-32" onClick={s.pause}>
            <Pause size={18} /> Pause
          </Button>
        ) : (
          <Button
            size="lg"
            className="w-32"
            onClick={() => {
              ensureNotificationPermission();
              s.status === "paused" ? s.resume() : s.start();
            }}
          >
            <Play size={18} /> {s.status === "paused" ? "Resume" : "Start"}
          </Button>
        )}
        <Button variant="secondary" size="lg" onClick={s.skip} aria-label="Skip">
          <SkipForward size={18} />
        </Button>
      </div>

      {/* Label + presets (focus mode only) */}
      {s.mode === "focus" && (
        <div className="w-full max-w-sm flex flex-col gap-3">
          <Input
            placeholder="Sedang mengerjakan apa? (opsional)"
            value={s.label}
            onChange={(e) => s.setLabel(e.target.value)}
          />
          <div className="flex flex-wrap gap-1.5 justify-center">
            {FOCUS_PRESETS.map((min) => (
              <button
                key={min}
                onClick={() => s.configure({ focusMin: min })}
                disabled={s.status !== "idle"}
                className={cn(
                  "rounded-pill px-3 h-8 text-xs border transition-colors disabled:opacity-40",
                  s.settings.focusMin === min
                    ? "border-primary text-primary-fg bg-primary/10"
                    : "border-line text-slate-400 hover:text-slate-200"
                )}
              >
                {min}m
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => ensureNotificationPermission()}
        className="flex items-center gap-1.5 text-xs muted hover:text-slate-300"
      >
        <Bell size={13} /> Aktifkan notifikasi browser
      </button>
    </div>
  );
}
