"use client";

import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/client";
import { useTranslations } from "next-intl";

export function SignOutButton() {
  const t = useTranslations("nav");

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={async () => {
        await signOut();
        // Reload so the server-rendered session is fully cleared.
        window.location.href = "/";
      }}
    >
      {t("signOut")}
    </Button>
  );
}
