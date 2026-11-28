// Static superset of supported locales. `settings/i18n.enabledLocales` decides
// which of these are ACTIVE at runtime (enforced in `app/[locale]/layout.tsx`).
// Adding a locale requires: a `messages/<locale>.json` file, an entry here,
// and a redeploy so the middleware + static routing pick it up.

export const SUPPORTED_LOCALES = ["en", "es"] as const;

export const DEFAULT_LOCALE =
  (process.env.NEXT_PUBLIC_DEFAULT_LOCALE as string) ?? "en";
