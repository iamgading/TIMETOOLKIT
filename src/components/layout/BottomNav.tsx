"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { MoreHorizontal, X, LogOut } from "lucide-react";
import { NAV_ITEMS } from "./nav-items";
import { cn } from "@/lib/utils/cn";
import { getSupabaseBrowser } from "@/lib/supabase/client";

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const primary = NAV_ITEMS.filter((i) => i.primary);
  const secondary = NAV_ITEMS.filter((i) => !i.primary);
  const moreActive = secondary.some(
    (i) => pathname === i.href || pathname.startsWith(i.href + "/")
  );

  async function logout() {
    await getSupabaseBrowser().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-base-700/95 backdrop-blur border-t border-line pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {primary.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1 h-16 text-[11px] active:bg-base-600 transition-colors",
                  active ? "text-primary-fg" : "text-slate-500"
                )}
              >
                {active && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />
                )}
                <Icon size={22} />
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={() => setOpen(true)}
            className={cn(
              "relative flex flex-col items-center justify-center gap-1 h-16 text-[11px] active:bg-base-600 transition-colors",
              moreActive ? "text-primary-fg" : "text-slate-500"
            )}
          >
            {moreActive && (
              <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />
            )}
            <MoreHorizontal size={22} />
            More
          </button>
        </div>
      </nav>

      {open && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/50"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute bottom-0 inset-x-0 bg-base-700 border-t border-line rounded-t-2xl p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] animate-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold">Menu</span>
              <button onClick={() => setOpen(false)} className="muted">
                <X size={20} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {secondary.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="surface-inset flex items-center gap-3 px-3 h-12"
                  >
                    <Icon size={18} className="text-slate-400" />
                    <span className="text-sm">{item.label}</span>
                  </Link>
                );
              })}
              <button
                onClick={logout}
                className="surface-inset flex items-center gap-3 px-3 h-12 text-danger"
              >
                <LogOut size={18} />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
