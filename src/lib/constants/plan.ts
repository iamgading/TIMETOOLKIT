import type { TemplateBlock } from "@/lib/types/database";

export const DEFAULT_PLAN_TEMPLATE: TemplateBlock[] = [
  { time_range: "04:30 – 05:30", label: "Subuh + Morning Routine", type: "prayer" },
  { time_range: "05:30 – 07:00", label: "Deep Work Block 1", type: "focus", note: "Hardest task first" },
  { time_range: "07:00 – 08:00", label: "Breakfast + Prep", type: "rest" },
  { time_range: "08:00 – 11:45", label: "Classes / Study Block", type: "work" },
  { time_range: "12:00 – 13:00", label: "Dzuhur + Lunch", type: "prayer" },
  { time_range: "13:00 – 15:00", label: "Deep Work Block 2", type: "focus", note: "Project work" },
  { time_range: "15:15 – 15:45", label: "Ashar + Break", type: "prayer" },
  { time_range: "15:45 – 17:30", label: "Light Work / Review", type: "work", note: "Email, small tasks" },
  { time_range: "17:45 – 18:15", label: "Maghrib + Rest", type: "prayer" },
  { time_range: "18:15 – 19:00", label: "Exercise / Walk", type: "rest" },
  { time_range: "19:00 – 19:30", label: "Isya + Dinner", type: "prayer" },
  { time_range: "19:30 – 21:30", label: "Deep Work Block 3", type: "focus", note: "Side project / creative" },
  { time_range: "21:30 – 22:30", label: "Wind Down + Reading", type: "rest", note: "No screens last 30m" },
  { time_range: "22:30", label: "Sleep", type: "rest", note: "7+ hours target" },
];

export const BLOCK_TYPE_META: Record<
  TemplateBlock["type"],
  { label: string; border: string; dot: string }
> = {
  prayer: { label: "Prayer", border: "border-l-success", dot: "bg-success" },
  focus: { label: "Focus", border: "border-l-primary", dot: "bg-primary" },
  work: { label: "Work", border: "border-l-warning", dot: "bg-warning" },
  rest: { label: "Rest", border: "border-l-info", dot: "bg-info" },
  custom: { label: "Custom", border: "border-l-slate-500", dot: "bg-slate-500" },
};
