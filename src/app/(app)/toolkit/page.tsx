"use client";

import { Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { TechniqueCard } from "@/components/toolkit/TechniqueCard";
import { Card } from "@/components/ui/Card";
import { TECHNIQUES, techniqueOfTheDay } from "@/lib/constants/toolkit";
import { todayISO } from "@/lib/utils/dates";

export default function ToolkitPage() {
  const featured = techniqueOfTheDay(todayISO());

  return (
    <div>
      <PageHeader
        title="Toolkit"
        subtitle="Teknik berbasis riset untuk melawan prokrastinasi."
      />

      <Card className="mb-6 border-l-2 border-l-primary">
        <div className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-primary-fg mb-2">
          <Sparkles size={14} /> Technique of the Day
        </div>
        <h2 className="text-lg font-semibold">{featured.title}</h2>
        <p className="text-sm muted mt-1">{featured.description}</p>
        <div className="surface-inset border-l-2 border-l-primary p-3 mt-3">
          <p className="text-sm">{featured.action}</p>
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        {TECHNIQUES.map((t) => (
          <TechniqueCard key={t.id} technique={t} />
        ))}
      </div>
    </div>
  );
}
