import type { Quadrant } from "@/lib/types/database";

export interface QuadrantMeta {
  key: Quadrant;
  emoji: string;
  title: string;
  subtitle: string;
  border: string;
  accent: string;
}

export const QUADRANTS: QuadrantMeta[] = [
  {
    key: "do",
    emoji: "🔥",
    title: "Do Now",
    subtitle: "Urgent + Important",
    border: "border-t-danger",
    accent: "text-danger",
  },
  {
    key: "schedule",
    emoji: "📅",
    title: "Schedule",
    subtitle: "Not Urgent + Important",
    border: "border-t-primary",
    accent: "text-primary-fg",
  },
  {
    key: "delegate",
    emoji: "🤝",
    title: "Delegate / Quick",
    subtitle: "Urgent + Not Important",
    border: "border-t-warning",
    accent: "text-warning",
  },
  {
    key: "drop",
    emoji: "🗑",
    title: "Drop",
    subtitle: "Not Urgent + Not Important",
    border: "border-t-slate-500",
    accent: "text-slate-400",
  },
];
