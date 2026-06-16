import { formatClock } from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";

const SIZE = 260;
const STROKE = 10;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;

export function TimerRing({
  remainingSec,
  durationSec,
  mode,
  label,
}: {
  remainingSec: number;
  durationSec: number;
  mode: string;
  label: string;
}) {
  const progress = durationSec > 0 ? 1 - remainingSec / durationSec : 0;
  const offset = C * (1 - progress);

  const color =
    mode === "focus" ? "#6366f1" : mode === "short_break" ? "#14b8a6" : "#f59e0b";

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      <svg width={SIZE} height={SIZE} className="-rotate-90">
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          style={{ stroke: "rgb(var(--surface-3))" }}
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.5s linear" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("num text-6xl font-semibold tracking-tight")}>
          {formatClock(remainingSec)}
        </span>
        <span className="text-xs uppercase tracking-widest muted mt-2">{label}</span>
      </div>
    </div>
  );
}
