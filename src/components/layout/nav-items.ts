import {
  LayoutDashboard,
  Timer,
  CalendarDays,
  ListTodo,
  NotebookPen,
  Sparkles,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  primary?: boolean; // shown in mobile bottom bar
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, primary: true },
  { href: "/focus", label: "Focus", icon: Timer, primary: true },
  { href: "/planner", label: "Planner", icon: CalendarDays, primary: true },
  { href: "/tasks", label: "Tasks", icon: ListTodo, primary: true },
  { href: "/journal", label: "Journal", icon: NotebookPen },
  { href: "/toolkit", label: "Toolkit", icon: Sparkles },
  { href: "/stats", label: "Stats", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];
