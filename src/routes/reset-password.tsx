import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { supabase } from "@/integrations/supabase/client";
import { validateNewPassword } from "@/lib/auth-password";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Buat Sandi Baru — POS UKM" },
      { name: "description", content: "Buat sandi baru untuk akun developer POS UKM." },
      { property: "og:title", content: "Buat Sandi Baru — POS UKM" },
      { property: "og:description", content: "Pulihkan akses akun developer dengan sandi baru." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

type RecoveryStatus = "checking" | "ready" | "invalid" | "success";

function ResetPasswordPage() {
  const [status, setStatus] = useState<RecoveryStatus>("checking");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkRecoverySession() {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const isRecoveryHash = hash.get("type") === "recovery";
      const recoveryCode = new URLSearchParams(window.location.search).get("code");

      if (!isRecoveryHash && !recoveryCode) {
        if (active) setStatus("invalid");
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      setStatus(!error && data.session ? "ready" : "invalid");
    }

    void checkRecoverySession();
    return () => {
      active = false;
    };
  }, []);

  async function savePassword() {
    const validationError = validateNewPassword(password, confirmation);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setBusy(false);
      toast.error("Sandi belum berhasil diubah. Minta tautan reset baru lalu coba lagi.");
      return;
    }

    await supabase.auth.signOut();
    setBusy(false);
    setStatus("success");
  }

  return (
    <div className="min-h-screen bg-sidebar px-3 py-6 sm:px-4 sm:py-8">
      <div className="mx-auto max-w-md space-y-4">
        <div className="flex items-center gap-2 text-sidebar-foreground">
          <ShieldCheck className="size-6 text-primary" />
          <h1 className="text-xl font-bold">Kontrol Developer</h1>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Buat Sandi Baru</CardTitle>
            <CardDescription>
              {status === "success"
                ? "Sandi Anda sudah diperbarui."
                : "Gunakan minimal 8 karakter dan simpan sandi baru di tempat yang aman."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {status === "checking" && (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                <Loader2 className="size-5 animate-spin" /> Memeriksa tautan reset…
              </div>
            )}
            {status === "invalid" && (
              <>
                <p className="text-sm text-muted-foreground">
                  Tautan reset tidak valid atau sudah kedaluwarsa. Kembali ke halaman masuk untuk meminta tautan baru.
                </p>
                <Button asChild className="h-11 w-full">
                  <Link to="/kontrol">Kembali ke Masuk Developer</Link>
                </Button>
              </>
            )}
            {status === "ready" && (
              <>
                <div className="space-y-1">
                  <Label htmlFor="new-password">Sandi baru</Label>
                  <PasswordInput
                    id="new-password"
                    autoComplete="new-password"
                    value={password}
                    disabled={busy}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="confirm-password">Ulangi sandi baru</Label>
                  <PasswordInput
                    id="confirm-password"
                    autoComplete="new-password"
                    value={confirmation}
                    disabled={busy}
                    onChange={(event) => setConfirmation(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") void savePassword();
                    }}
                  />
                </div>
                <Button className="h-11 w-full" disabled={busy} onClick={() => void savePassword()}>
                  {busy && <Loader2 className="animate-spin" />}
                  Simpan Sandi Baru
                </Button>
              </>
            )}
            {status === "success" && (
              <>
                <div className="flex items-start gap-3 rounded-lg bg-primary/10 p-4 text-sm">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                  <p>Sandi berhasil diubah. Silakan masuk kembali menggunakan sandi baru.</p>
                </div>
                <Button asChild className="h-11 w-full">
                  <Link to="/kontrol">Masuk Developer</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
