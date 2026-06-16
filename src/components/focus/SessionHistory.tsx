import { Coffee, Target } from "lucide-react";
import type { FocusSession } from "@/lib/types/database";
import { EmptyState } from "@/components/ui/Skeleton";
import { format } from "date-fns";

export function SessionHistory({ sessions }: { sessions: FocusSession[] }) {
  if (sessions.length === 0) {
    return (
      <EmptyState
        icon={<Target size={22} />}
        title="Belum ada sesi hari ini"
        hint="Mulai timer di atas untuk mencatat sesi fokus pertamamu."
      />
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-line">
      {sessions.map((s) => (
        <li key={s.id} className="flex items-center gap-3 py-2.5">
          <span
            className={
              s.mode === "focus" ? "text-primary" : "text-success"
            }
          >
            {s.mode === "focus" ? <Target size={16} /> : <Coffee size={16} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm truncate">
              {s.label || (s.mode === "focus" ? "Focus session" : "Break")}
            </p>
            <p className="text-xs muted num">
              {s.ended_at ? format(new Date(s.ended_at), "HH:mm") : "—"} ·{" "}
              {s.duration_minutes}m
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
