import { cn } from "@/lib/utils/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-btn bg-base-600", className)} />;
}

export function EmptyState({
  icon,
  title,
  hint,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-card border border-dashed border-line p-6">
      {icon && <div className="text-slate-500">{icon}</div>}
      <p className="font-medium text-slate-300">{title}</p>
      {hint && <p className="text-sm muted">{hint}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
