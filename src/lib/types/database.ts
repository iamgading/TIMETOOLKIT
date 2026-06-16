// Hand-written DB types. Regenerate later with:
//   npx supabase gen types typescript --project-id <id> > src/lib/types/database.ts

export type FocusMode = "focus" | "short_break" | "long_break";
export type BlockType = "prayer" | "focus" | "work" | "rest" | "custom";
export type Quadrant = "do" | "schedule" | "delegate" | "drop";
export type Mood = "great" | "good" | "neutral" | "bad" | "angry" | "fire";
export type StreakType = "focus" | "journal" | "planner" | "overall";

export interface Profile {
  id: string;
  display_name: string;
  weekly_focus_goal: number;
  default_focus_duration: number;
  theme: string;
  created_at: string;
  updated_at: string;
}

export interface FocusSession {
  id: string;
  user_id: string;
  started_at: string;
  ended_at: string | null;
  duration_minutes: number;
  mode: FocusMode;
  label: string | null;
  completed: boolean;
  created_at: string;
}

export interface PlanBlock {
  id: string;
  user_id: string;
  date: string;
  time_range: string;
  label: string;
  type: BlockType;
  note: string | null;
  completed: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PlanTemplate {
  id: string;
  user_id: string;
  name: string;
  blocks: TemplateBlock[];
  is_default: boolean;
  created_at: string;
}

export interface TemplateBlock {
  time_range: string;
  label: string;
  type: BlockType;
  note?: string | null;
}

export interface Task {
  id: string;
  user_id: string;
  text: string;
  quadrant: Quadrant;
  completed: boolean;
  date: string;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  date: string;
  focus_question: string | null;
  journal_body: string | null;
  mood: Mood | null;
  gratitude: string | null;
  reflection: string | null;
  created_at: string;
  updated_at: string;
}

export interface Badge {
  id: string;
  user_id: string;
  badge_key: string;
  unlocked_at: string;
}

export interface Streak {
  id: string;
  user_id: string;
  type: StreakType;
  current_streak: number;
  best_streak: number;
  last_active_date: string | null;
  updated_at: string;
}
