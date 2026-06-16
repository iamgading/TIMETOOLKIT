import type { SupabaseClient } from "@supabase/supabase-js";
import type { JournalEntry, Mood, Streak } from "@/lib/types/database";
import { advanceStreak } from "@/lib/utils/streaks";
import { todayISO } from "@/lib/utils/dates";

export interface JournalFields {
  focus_question: string;
  journal_body: string;
  mood: Mood | null;
  gratitude: string;
  reflection: string;
}

export async function fetchEntry(
  supabase: SupabaseClient,
  userId: string,
  date: string
): Promise<JournalEntry | null> {
  const { data } = await supabase
    .from("journal_entries")
    .select("*")
    .eq("user_id", userId)
    .eq("date", date)
    .maybeSingle();
  return (data as JournalEntry) ?? null;
}

export async function saveEntry(
  supabase: SupabaseClient,
  userId: string,
  date: string,
  fields: JournalFields
): Promise<void> {
  await supabase.from("journal_entries").upsert(
    {
      user_id: userId,
      date,
      focus_question: fields.focus_question || null,
      journal_body: fields.journal_body || null,
      mood: fields.mood,
      gratitude: fields.gratitude || null,
      reflection: fields.reflection || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,date" }
  );

  // Advance the journal streak once per day when there is real content for today.
  const hasContent =
    !!fields.journal_body.trim() ||
    !!fields.gratitude.trim() ||
    !!fields.reflection.trim();

  if (date === todayISO() && hasContent) {
    const { data: streakRow } = await supabase
      .from("streaks")
      .select("*")
      .eq("user_id", userId)
      .eq("type", "journal")
      .maybeSingle();

    if (!streakRow || streakRow.last_active_date !== date) {
      const next = advanceStreak(streakRow as Streak | null, date);
      await supabase.from("streaks").upsert(
        {
          user_id: userId,
          type: "journal",
          current_streak: next.current_streak,
          best_streak: next.best_streak,
          last_active_date: next.last_active_date,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,type" }
      );
    }
  }
}

export async function fetchRecentEntries(
  supabase: SupabaseClient,
  userId: string,
  limit = 30
): Promise<JournalEntry[]> {
  const { data } = await supabase
    .from("journal_entries")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false })
    .limit(limit);
  return (data as JournalEntry[]) ?? [];
}
