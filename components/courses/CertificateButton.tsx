"use client";

// Downloads a certificate PDF from the serverless API route. The server verifies
// completion, persists the certificate document, and returns application/pdf.

import { useState } from "react";
import { getIdToken } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function CertificateButton({ courseId }: { courseId: string }) {
  const t = useTranslations("courses");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function download() {
    setBusy(true);
    setError(null);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/certificates/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { error?: string }).error ?? "Failed to generate certificate");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `certificate-${courseId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <Button disabled={busy} onClick={download}>
        {t("downloadCertificate")}
      </Button>
      {error && <span className="text-sm text-red-600">{error}</span>}
    </div>
  );
}
