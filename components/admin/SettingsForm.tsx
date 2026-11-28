"use client";

// Admin settings: branding (site name, tagline, favicon upload) and enabled
// locales. The favicon upload goes to Firebase Storage via the server API,
// which validates size/type, then stores the download URL in settings/branding.

import { useEffect, useState } from "react";
import { authFetch } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslations } from "next-intl";
import { SUPPORTED_LOCALES } from "@/lib/i18n/locales";
import type { Settings } from "@/types";

export function SettingsForm() {
  const t = useTranslations("common");
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    authFetch("/api/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch((e) => setMessage((e as Error).message));
  }, []);

  async function saveBranding() {
    if (!settings) return;
    setSaving(true);
    setMessage(null);
    try {
      await authFetch("/api/settings", {
        method: "PUT",
        body: { branding: settings.branding },
      });
      setMessage(t("saved"));
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function saveLocales(enabledLocales: string[]) {
    if (!settings) return;
    try {
      await authFetch("/api/settings", {
        method: "PUT",
        body: { i18n: { ...settings.i18n, enabledLocales } },
      });
      setMessage(t("saved"));
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  async function uploadFavicon(file: File) {
    setMessage(null);
    try {
      const form = new FormData();
      form.append("file", file);
      await authFetch("/api/settings/favicon", { method: "POST", body: form });
      setMessage(t("saved"));
      // Refresh branding so the new favicon URL shows.
      const res = await authFetch("/api/settings");
      setSettings(await res.json());
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  if (!settings) return <p className="text-sm text-slate-500">{t("loading")}</p>;

  const toggleLocale = (locale: string) => {
    const current = settings.i18n.enabledLocales;
    const next = current.includes(locale)
      ? current.filter((l) => l !== locale)
      : [...current, locale];
    void saveLocales(next);
    setSettings({ ...settings, i18n: { ...settings.i18n, enabledLocales: next } });
  };

  return (
    <div className="space-y-6">
      {message && <p className="text-sm text-emerald-600">{message}</p>}

      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
          <CardDescription>Site name, tagline and favicon.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Site name</Label>
            <Input
              value={settings.branding.siteName}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  branding: { ...settings.branding, siteName: e.target.value },
                })
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Tagline</Label>
            <Input
              value={settings.branding.tagline ?? ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  branding: { ...settings.branding, tagline: e.target.value },
                })
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Favicon (.png / .ico, ≤ 2 MB)</Label>
            <Input
              type="file"
              accept="image/png,image/x-icon,image/vnd.microsoft.icon,image/webp,image/jpeg"
              onChange={(e) => e.target.files?.[0] && uploadFavicon(e.target.files[0])}
            />
            {settings.branding.faviconUrl && (
              <p className="text-xs text-slate-500">{settings.branding.faviconUrl}</p>
            )}
          </div>
          <Button disabled={saving} onClick={saveBranding}>
            {saving ? t("loading") : t("save")}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Languages</CardTitle>
          <CardDescription>
            Enable or disable locales. next-intl reads this list at request time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {SUPPORTED_LOCALES.map((locale) => (
            <label key={locale} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.i18n.enabledLocales.includes(locale)}
                onChange={() => toggleLocale(locale)}
              />
              {locale}
            </label>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
