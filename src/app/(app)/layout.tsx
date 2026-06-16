import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { Header } from "@/components/layout/Header";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { UserProvider } from "@/components/layout/UserProvider";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <ThemeProvider>
      <UserProvider userId={user.id}>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex-1 min-w-0 flex flex-col">
            <Header />
            <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-8 overflow-x-clip">
              {children}
            </main>
          </div>
          <BottomNav />
        </div>
      </UserProvider>
    </ThemeProvider>
  );
}
