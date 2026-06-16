"use client";

import { useCallback, useEffect, useState } from "react";
import { Moon, Sun, Save, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { useTheme } from "@/components/layout/ThemeProvider";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useUser } from "@/lib/hooks/useUser";
import { useTimerStore } from "@/lib/store/timerStore";
import type { Profile } from "@/lib/types/database";

export default function SettingsPage() {
  const { userId } = useUser();
  const toast = useToast();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const configure = useTimerStore((s) => s.configure);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(20);
  const [duration, setDuration] = useState(25);
  const [email, setEmail] = useState("");

  const load = useCallback(async () => {
    if (!userId) return;
    const supabase = getSupabaseBrowser();
    const [{ data: profile }, { data: auth }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.auth.getUser(),
    ]);
    const p = profile as Profile | null;
    if (p) {
      setName(p.display_name ?? "");
      setGoal(p.weekly_focus_goal ?? 20);
      setDuration(p.default_focus_duration ?? 25);
    }
    setEmail(auth.user?.email ?? "");
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  async function save() {
    if (!userId) return;
    setSaving(true);
    const { error } = await getSupabaseBrowser()
      .from("profiles")
      .upsert(
        {
          id: userId,
          display_name: name,
          weekly_focus_goal: goal,
          default_focus_duration: duration,
          theme,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
    setSaving(false);
    if (error) {
      toast.error("Gagal menyimpan.");
      return;
    }
    configure({ focusMin: duration });
    toast.success("Pengaturan disimpan.");
  }

  async function logout() {
    await getSupabaseBrowser().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="Settings" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <PageHeader title="Settings" subtitle="Profil & preferensi." />

      <div className="flex flex-col gap-4">
        <Card>
          <CardTitle>Profil</CardTitle>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-sm mb-1 block">Nama tampilan</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm mb-1 block muted">Email</label>
              <Input value={email} disabled />
            </div>
          </div>
        </Card>

        <Card>
          <CardTitle>Fokus</CardTitle>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm mb-1 block">Target mingguan (sesi)</label>
              <Input
                type="number"
                min={1}
                value={goal}
                onChange={(e) => setGoal(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="text-sm mb-1 block">Durasi default (menit)</label>
              <Input
                type="number"
                min={5}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              />
            </div>
          </div>
        </Card>

        <Card>
          <CardTitle>Tampilan</CardTitle>
          <div className="flex gap-2">
            <Button
              variant={theme === "dark" ? "primary" : "secondary"}
              onClick={() => setTheme("dark")}
            >
              <Moon size={16} /> Dark
            </Button>
            <Button
              variant={theme === "light" ? "primary" : "secondary"}
              onClick={() => setTheme("light")}
            >
              <Sun size={16} /> Light
            </Button>
          </div>
        </Card>

        <div className="flex items-center justify-between">
          <Button onClick={save} disabled={saving}>
            <Save size={16} /> {saving ? "Menyimpan…" : "Simpan"}
          </Button>
          <Button variant="ghost" onClick={logout} className="text-danger">
            <LogOut size={16} /> Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
