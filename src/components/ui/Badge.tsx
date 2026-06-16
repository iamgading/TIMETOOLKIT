import { cn } from "@/lib/utils/cn";

type Tone = "primary" | "success" | "warning" | "danger" | "info" | "neutral";

const TONES: Record<Tone, string> = {
  primary: "bg-primary/15 text-primary-fg",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-danger/15 text-danger",
  info: "bg-info/15 text-slate-300",
  neutral: "bg-base-600 text-slate-300",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-medium",
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
