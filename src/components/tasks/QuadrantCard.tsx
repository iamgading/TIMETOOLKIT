"use client";

import type { Task } from "@/lib/types/database";
import type { QuadrantMeta } from "@/lib/constants/tasks";
import { TaskItem } from "./TaskItem";
import { cn } from "@/lib/utils/cn";

export function QuadrantCard({
  meta,
  tasks,
  onToggle,
  onDelete,
}: {
  meta: QuadrantMeta;
  tasks: Task[];
  onToggle: (t: Task) => void;
  onDelete: (t: Task) => void;
}) {
  const active = tasks.filter((t) => !t.completed).length;
  return (
    <div className={cn("surface border-t-2 p-3 flex flex-col min-h-[140px]", meta.border)}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span>{meta.emoji}</span>
          <div>
            <h3 className={cn("text-sm font-semibold", meta.accent)}>{meta.title}</h3>
            <p className="text-[11px] muted">{meta.subtitle}</p>
          </div>
        </div>
        <span className="num text-xs muted">{active}</span>
      </div>

      <div className="flex-1 divide-y divide-line/60">
        {tasks.length === 0 ? (
          <p className="text-xs muted py-3">Kosong.</p>
        ) : (
          tasks.map((t) => (
            <TaskItem key={t.id} task={t} onToggle={onToggle} onDelete={onDelete} />
          ))
        )}
      </div>
    </div>
  );
}
