"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { authFetch, signInWithGoogle } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function SignInForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setBusy(true);
    setError(null);
    try {
      // 1. Obtain an ID token from the Google popup.
      const token = await signInWithGoogle();
      if (!token) return;

      // 2. Send it to the server, which verifies it, ensures the user document
      //    exists (role: "student"), and sets an httpOnly session cookie.
      const res = await authFetch("/api/auth/session", { method: "POST" });
      const { role } = await res.json();

      // 3. Route to the role's dashboard (locale-aware).
      router.push(`/${role}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-4">
      <Button size="lg" disabled={busy} onClick={handleSignIn}>
        <GoogleIcon />
        {busy ? t("signingIn") : t("google")}
      </Button>
      {error && <p className="text-center text-sm text-red-600">{error}</p>}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="currentColor"
        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
      />
    </svg>
  );
}
