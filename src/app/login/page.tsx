"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [magicMode, setMagicMode] = useState(false);

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = getSupabaseBrowser();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = getSupabaseBrowser();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Magic link terkirim. Cek email kamu.");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 mb-8">
          <Logo size={32} />
          <span className="text-lg font-semibold tracking-tight">Time Toolkit</span>
        </div>

        <h1 className="text-2xl font-semibold mb-1">Masuk</h1>
        <p className="text-sm muted mb-6">
          Operating system harianmu. Konsistensi mengalahkan intensitas.
        </p>

        <form
          onSubmit={magicMode ? handleMagicLink : handlePasswordLogin}
          className="flex flex-col gap-3"
        >
          <div>
            <label className="text-xs muted mb-1 block">Email</label>
            <Input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kamu@email.com"
            />
          </div>

          {!magicMode && (
            <div>
              <label className="text-xs muted mb-1 block">Password</label>
              <Input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          )}

          <Button type="submit" disabled={loading} className="mt-1">
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : magicMode ? (
              <Mail size={16} />
            ) : null}
            {magicMode ? "Kirim magic link" : "Masuk"}
          </Button>
        </form>

        <button
          onClick={() => setMagicMode((m) => !m)}
          className="mt-4 text-sm text-primary-fg hover:underline"
        >
          {magicMode ? "Pakai password" : "Pakai magic link"}
        </button>

        <p className="mt-8 text-xs muted">
          Akun dibuat manual via Supabase dashboard. Tidak ada registrasi publik.
        </p>
      </div>
    </div>
  );
}
