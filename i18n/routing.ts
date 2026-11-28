import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "@/lib/i18n/locales";

// Static routing config used by the middleware and the navigation helpers.
// `enabledLocales` (from Firestore) can disable a locale at runtime, but the
// middleware must know the full superset to match URLs like /es/... correctly.
export const routing = defineRouting({
  locales: SUPPORTED_LOCALES as unknown as string[],
  defaultLocale: DEFAULT_LOCALE,
});
