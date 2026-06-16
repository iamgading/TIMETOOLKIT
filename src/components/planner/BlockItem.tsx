"use client";

import { Check, Trash2 } from "lucide-react";
import type { PlanBlock } from "@/lib/types/database";
import { BLOCK_TYPE_META } from "@/lib/constants/plan";
import { cn } from "@/lib/utils/cn";
import { Badge } from "@/components/ui/Badge";

export function BlockItem({
  block,
  onToggle,
  onDelete,
}: {
  block: PlanBlock;
  onToggle: (b: PlanBlock) => void;
  onDelete: (b: PlanBlock) => void;
}) {
  const meta = BLOCK_TYPE_META[block.type];
  return (
    <div
      className={cn(
        "group flex items-start gap-3 surface-inset border-l-2 pl-3 pr-2 py-2.5",
        meta.border,
        block.completed && "opacity-60"
      )}
    >
      <button
        onClick={() => onToggle(block)}
        className={cn(
          "mt-0.5 h-5 w-5 shrink-0 rounded border flex items-center justify-center transition-colors",
          block.completed
            ? "bg-success border-success text-white"
            : "border-line hover:border-success"
        )}
        aria-label="Toggle selesai"
      >
        {block.completed && <Check size={13} />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="num text-xs muted">{block.time_range}</span>
          <Badge tone="neutral">{meta.label}</Badge>
        </div>
        <p className={cn("text-sm font-medium mt-0.5", block.completed && "line-through")}>
          {block.label}
        </p>
        {block.note && <p className="text-xs muted mt-0.5">{block.note}</p>}
      </div>

      <button
        onClick={() => onDelete(block)}
        className="muted opacity-0 group-hover:opacity-100 hover:text-danger transition-opacity p-1"
        aria-label="Hapus"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
