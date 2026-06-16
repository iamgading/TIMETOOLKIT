"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronLeft, LogOut } from "lucide-react";
import { NAV_ITEMS } from "./nav-items";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils/cn";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();

  async function logout() {
    await getSupabaseBrowser().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r border-line bg-base-700 transition-all sticky top-0 h-screen",
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div className="flex items-center gap-2 px-4 h-16 border-b border-line">
        <Logo size={24} className="shrink-0" />
        {!collapsed && (
          <span className="font-semibold tracking-tight">Time Toolkit</span>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="ml-auto muted hover:text-slate-200"
          aria-label="Toggle sidebar"
        >
          <ChevronLeft
            size={18}
            className={cn("transition-transform", collapsed && "rotate-180")}
          />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                "flex items-center gap-3 rounded-btn px-3 h-10 text-sm transition-colors",
                active
                  ? "bg-primary/15 text-primary-fg font-medium"
                  : "text-slate-400 hover:bg-base-600 hover:text-slate-200"
              )}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line p-2">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-btn px-3 h-10 text-sm text-slate-400 hover:bg-base-600 hover:text-danger transition-colors"
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
