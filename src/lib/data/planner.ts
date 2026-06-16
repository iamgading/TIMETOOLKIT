import type { SupabaseClient } from "@supabase/supabase-js";
import type { PlanBlock, TemplateBlock } from "@/lib/types/database";
import { DEFAULT_PLAN_TEMPLATE } from "@/lib/constants/plan";
import { blockStartTime } from "@/lib/utils/dates";

export async function fetchBlocks(
  supabase: SupabaseClient,
  userId: string,
  date: string
): Promise<PlanBlock[]> {
  const { data } = await supabase
    .from("plan_blocks")
    .select("*")
    .eq("user_id", userId)
    .eq("date", date)
    .order("sort_order", { ascending: true });
  return (data as PlanBlock[]) ?? [];
}

/** Insert a list of template blocks for a given date. */
export async function applyTemplate(
  supabase: SupabaseClient,
  userId: string,
  date: string,
  blocks: TemplateBlock[] = DEFAULT_PLAN_TEMPLATE
): Promise<PlanBlock[]> {
  const rows = blocks.map((b, i) => ({
    user_id: userId,
    date,
    time_range: b.time_range,
    label: b.label,
    type: b.type,
    note: b.note ?? null,
    completed: false,
    sort_order: i,
  }));
  const { data } = await supabase.from("plan_blocks").insert(rows).select();
  return (data as PlanBlock[]) ?? [];
}

export async function copyDay(
  supabase: SupabaseClient,
  userId: string,
  fromDate: string,
  toDate: string
): Promise<PlanBlock[]> {
  const source = await fetchBlocks(supabase, userId, fromDate);
  const blocks: TemplateBlock[] = source.map((b) => ({
    time_range: b.time_range,
    label: b.label,
    type: b.type,
    note: b.note,
  }));
  return applyTemplate(supabase, userId, toDate, blocks);
}

export function nextSortOrder(blocks: PlanBlock[]): number {
  return blocks.length ? Math.max(...blocks.map((b) => b.sort_order)) + 1 : 0;
}

/** Sort blocks chronologically by their start time. */
export function sortByTime(blocks: PlanBlock[]): PlanBlock[] {
  return [...blocks].sort((a, b) =>
    blockStartTime(a.time_range).localeCompare(blockStartTime(b.time_range))
  );
}
