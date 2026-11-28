"use client";

import { useState } from "react";
import { authFetch } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

/** Enrolment request button used on the course detail page. */
export function EnrolButton({ courseId }: { courseId: string }) {
  const t = useTranslations("courses");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function request() {
    setBusy(true);
    setError(null);
    try {
      await authFetch(`/api/courses/${courseId}/enrolments`, {
        method: "POST",
        body: { action: "request" },
      });
      window.location.reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <Button disabled={busy} onClick={request}>
        {t("enrol")}
      </Button>
      {error && <span className="text-sm text-red-600">{error}</span>}
    </div>
  );
}
