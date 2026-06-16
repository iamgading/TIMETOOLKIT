"use client";

import { Check, Trash2, CalendarClock } from "lucide-react";
import type { Task } from "@/lib/types/database";
import { cn } from "@/lib/utils/cn";
import { todayISO, formatShortID } from "@/lib/utils/dates";

export function TaskItem({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: (t: Task) => void;
  onDelete: (t: Task) => void;
}) {
  const overdue = !task.completed && task.due_date && task.due_date < todayISO();

  return (
    <div className="group flex items-start gap-2 py-1.5">
      <button
        onClick={() => onToggle(task)}
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0 rounded border flex items-center justify-center transition-colors",
          task.completed
            ? "bg-success border-success text-white"
            : "border-line hover:border-success"
        )}
        aria-label="Toggle"
      >
        {task.completed && <Check size={11} />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={cn("text-sm break-words", task.completed && "line-through muted")}>
          {task.text}
        </p>
        {task.due_date && (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[11px] mt-0.5",
              overdue ? "text-danger" : "muted"
            )}
          >
            <CalendarClock size={11} />
            {formatShortID(task.due_date)}
            {overdue && " · overdue"}
          </span>
        )}
      </div>

      <button
        onClick={() => onDelete(task)}
        className="muted opacity-0 group-hover:opacity-100 hover:text-danger transition-opacity"
        aria-label="Hapus"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
