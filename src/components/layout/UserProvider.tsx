"use client";

import { createContext, useContext } from "react";

const UserContext = createContext<string | null>(null);

/** Provides the authenticated user id, seeded synchronously from the server
 *  layout so client pages can fetch data immediately (no getUser() round-trip
 *  on every navigation). */
export function UserProvider({
  userId,
  children,
}: {
  userId: string;
  children: React.ReactNode;
}) {
  return <UserContext.Provider value={userId}>{children}</UserContext.Provider>;
}

export function useUserId(): string | null {
  return useContext(UserContext);
}
