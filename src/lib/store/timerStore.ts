import { create } from "zustand";
import type { FocusMode } from "@/lib/types/database";

export interface TimerSettings {
  focusMin: number;
  shortMin: number;
  longMin: number;
  cyclesBeforeLong: number;
  autoStart: boolean;
}

export interface CompletedSession {
  mode: FocusMode;
  durationMin: number;
  startedAt: string; // ISO
  endedAt: string; // ISO
  label: string | null;
}

type Status = "idle" | "running" | "paused";

interface TimerState {
  mode: FocusMode;
  status: Status;
  settings: TimerSettings;
  durationSec: number;
  remainingSec: number;
  endAt: number | null; // epoch ms when remaining hits 0 (running only)
  startedAt: string | null; // ISO when current run started
  focusCountInCycle: number; // completed focus sessions toward the long break
  label: string;
  pending: CompletedSession | null; // consumed by the page to persist

  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  skip: () => void;
  tick: () => void;
  setMode: (mode: FocusMode) => void;
  setLabel: (label: string) => void;
  configure: (s: Partial<TimerSettings>) => void;
  clearPending: () => void;
}

export const DEFAULT_SETTINGS: TimerSettings = {
  focusMin: 25,
  shortMin: 5,
  longMin: 15,
  cyclesBeforeLong: 4,
  autoStart: false,
};

function durationFor(mode: FocusMode, s: TimerSettings): number {
  if (mode === "focus") return s.focusMin * 60;
  if (mode === "short_break") return s.shortMin * 60;
  return s.longMin * 60;
}

export const useTimerStore = create<TimerState>((set, get) => ({
  mode: "focus",
  status: "idle",
  settings: DEFAULT_SETTINGS,
  durationSec: DEFAULT_SETTINGS.focusMin * 60,
  remainingSec: DEFAULT_SETTINGS.focusMin * 60,
  endAt: null,
  startedAt: null,
  focusCountInCycle: 0,
  label: "",
  pending: null,

  start: () => {
    const { remainingSec } = get();
    set({
      status: "running",
      endAt: Date.now() + remainingSec * 1000,
      startedAt: new Date().toISOString(),
    });
  },

  pause: () => {
    const { endAt } = get();
    if (endAt == null) return;
    const remaining = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    set({ status: "paused", remainingSec: remaining, endAt: null });
  },

  resume: () => {
    const { remainingSec } = get();
    set({ status: "running", endAt: Date.now() + remainingSec * 1000 });
  },

  reset: () => {
    const { mode, settings } = get();
    const d = durationFor(mode, settings);
    set({ status: "idle", durationSec: d, remainingSec: d, endAt: null, startedAt: null });
  },

  skip: () => {
    // Move to the next mode without logging a completion.
    const { mode, settings, focusCountInCycle } = get();
    advance(set, mode, settings, focusCountInCycle, false);
  },

  tick: () => {
    const { status, endAt } = get();
    if (status !== "running" || endAt == null) return;
    const remaining = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    if (remaining <= 0) {
      const { mode, settings, focusCountInCycle, startedAt, label } = get();
      const completed: CompletedSession = {
        mode,
        durationMin: Math.round(durationFor(mode, settings) / 60),
        startedAt: startedAt ?? new Date(Date.now() - durationFor(mode, settings) * 1000).toISOString(),
        endedAt: new Date().toISOString(),
        label: mode === "focus" ? label || null : null,
      };
      advance(set, mode, settings, focusCountInCycle, true, completed);
    } else {
      set({ remainingSec: remaining });
    }
  },

  setMode: (mode) => {
    const { settings } = get();
    const d = durationFor(mode, settings);
    set({ mode, status: "idle", durationSec: d, remainingSec: d, endAt: null, startedAt: null });
  },

  setLabel: (label) => set({ label }),

  configure: (partial) => {
    const settings = { ...get().settings, ...partial };
    const { mode, status } = get();
    const d = durationFor(mode, settings);
    // Only resize the current timer if it isn't actively counting.
    if (status === "idle") {
      set({ settings, durationSec: d, remainingSec: d });
    } else {
      set({ settings });
    }
  },

  clearPending: () => set({ pending: null }),
}));

function advance(
  set: (partial: Partial<TimerState>) => void,
  mode: FocusMode,
  settings: TimerSettings,
  focusCountInCycle: number,
  logged: boolean,
  completed?: CompletedSession
) {
  let nextMode: FocusMode;
  let nextCount = focusCountInCycle;

  if (mode === "focus") {
    nextCount = focusCountInCycle + 1;
    nextMode = nextCount >= settings.cyclesBeforeLong ? "long_break" : "short_break";
  } else {
    // After any break, go back to focus. Reset cycle after a long break.
    nextMode = "focus";
    if (mode === "long_break") nextCount = 0;
  }

  const d = durationFor(nextMode, settings);
  set({
    mode: nextMode,
    focusCountInCycle: nextCount,
    durationSec: d,
    remainingSec: d,
    status: settings.autoStart ? "running" : "idle",
    endAt: settings.autoStart ? Date.now() + d * 1000 : null,
    startedAt: settings.autoStart ? new Date().toISOString() : null,
    pending: logged && completed ? completed : null,
  });
}
