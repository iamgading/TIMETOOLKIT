import { formatClock } from "@/lib/utils/dates";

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
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="w-full max-w-[260px] h-auto mx-auto"
      role="timer"
    >
      {/* track */}
      <circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={R}
        fill="none"
        style={{ stroke: "rgb(var(--surface-3))" }}
        strokeWidth={STROKE}
      />
      {/* progress */}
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
        transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        style={{ transition: "stroke-dashoffset 0.5s linear" }}
      />
      {/* time */}
      <text
        x="50%"
        y="48%"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="currentColor"
        style={{ fontFamily: "var(--font-jetbrains), monospace", fontWeight: 600 }}
        fontSize="56"
      >
        {formatClock(remainingSec)}
      </text>
      {/* label */}
      <text
        x="50%"
        y="64%"
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fill: "rgb(var(--muted))", letterSpacing: "0.18em" }}
        fontSize="13"
      >
        {label.toUpperCase()}
      </text>
    </svg>
  );
}
