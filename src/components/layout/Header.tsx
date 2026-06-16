"use client";

import { Logo } from "@/components/ui/Logo";

/** Mobile-only top header (desktop uses the sidebar brand). */
export function Header({ title }: { title?: string }) {
  return (
    <header className="md:hidden sticky top-0 z-30 flex items-center gap-2 h-14 px-4 border-b border-line bg-base-700/95 backdrop-blur">
      <Logo size={22} />
      <span className="font-semibold">{title ?? "Time Toolkit"}</span>
    </header>
  );
}
