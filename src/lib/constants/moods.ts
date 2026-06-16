import type { Mood } from "@/lib/types/database";

export interface MoodMeta {
  key: Mood;
  emoji: string;
  label: string;
  color: string; // hex for charts
}

export const MOODS: MoodMeta[] = [
  { key: "great", emoji: "😊", label: "Great", color: "#14b8a6" },
  { key: "good", emoji: "🙂", label: "Good", color: "#6366f1" },
  { key: "neutral", emoji: "😐", label: "Neutral", color: "#64748b" },
  { key: "bad", emoji: "😔", label: "Bad", color: "#f59e0b" },
  { key: "angry", emoji: "😤", label: "Angry", color: "#f43f5e" },
  { key: "fire", emoji: "🔥", label: "Fire", color: "#fb7185" },
];

export const MOOD_MAP: Record<Mood, MoodMeta> = Object.fromEntries(
  MOODS.map((m) => [m.key, m])
) as Record<Mood, MoodMeta>;
