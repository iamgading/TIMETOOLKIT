"use client";

import { useUserId } from "@/components/layout/UserProvider";

/**
 * Returns the authenticated user id, seeded from the server layout via context.
 * Instant (no network round-trip), so pages can start fetching on mount.
 */
export function useUser() {
  const userId = useUserId();
  return { userId, loading: userId === null };
}
