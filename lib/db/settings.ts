import "server-only";

import { adminDb } from "@/lib/firebase/admin";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import type { Branding, Settings } from "@/types";

const DEFAULT_SETTINGS: Settings = {
  branding: { siteName: "Luma", tagline: "Learn without limits" },
  i18n: { enabledLocales: ["en", "es"], defaultLocale: DEFAULT_LOCALE },
};

export async function getSettings(): Promise<Settings> {
  const snap = await adminDb.collection("settings").doc("app").get();
  if (!snap.exists) return DEFAULT_SETTINGS;
  const data = snap.data() as Partial<Settings>;
  return {
    branding: { ...DEFAULT_SETTINGS.branding, ...data.branding },
    i18n: { ...DEFAULT_SETTINGS.i18n, ...data.i18n },
  };
}

/** Active locales, read from Firestore so admins can toggle them live. */
export async function getEnabledLocales(): Promise<string[]> {
  const settings = await getSettings();
  return settings.i18n.enabledLocales.length
    ? settings.i18n.enabledLocales
    : [DEFAULT_LOCALE];
}

export async function getBranding(): Promise<Branding> {
  return (await getSettings()).branding;
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  await adminDb.collection("settings").doc("app").set(patch, { merge: true });
}
