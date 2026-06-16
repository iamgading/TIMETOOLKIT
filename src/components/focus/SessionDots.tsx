import { cn } from "@/lib/utils/cn";

export function SessionDots({
  completed,
  total,
}: {
  completed: number;
  total: number;
}) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "h-2.5 w-2.5 rounded-full transition-colors",
            i < completed ? "bg-primary" : "bg-base-500"
          )}
        />
      ))}
    </div>
  );
}
