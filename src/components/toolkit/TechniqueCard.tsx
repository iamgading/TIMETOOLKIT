"use client";

import { useState } from "react";
import { ChevronDown, BookOpen, ArrowRight } from "lucide-react";
import type { Technique } from "@/lib/constants/toolkit";
import { cn } from "@/lib/utils/cn";

export function TechniqueCard({
  technique,
  defaultOpen = false,
}: {
  technique: Technique;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="surface overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 p-4 text-left"
      >
        <div>
          <h3 className="font-semibold">{technique.title}</h3>
          <p className="text-sm muted mt-0.5">{technique.description}</p>
        </div>
        <ChevronDown
          size={18}
          className={cn("muted shrink-0 transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-line pt-3">
          <p className="flex items-center gap-1.5 text-xs muted">
            <BookOpen size={13} /> {technique.source}
          </p>
          <div className="surface-inset border-l-2 border-l-primary p-3">
            <p className="flex items-start gap-2 text-sm">
              <ArrowRight size={15} className="text-primary mt-0.5 shrink-0" />
              {technique.action}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
