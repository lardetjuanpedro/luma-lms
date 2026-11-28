import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { getEnabledLocales } from "@/lib/db/settings";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Runtime enforcement: `settings/i18n.enabledLocales` can disable a locale
  // without a redeploy. A disabled locale bounces to the first enabled one.
  const enabled = await getEnabledLocales();
  if (!enabled.includes(locale)) {
    redirect(`/${enabled[0] ?? routing.defaultLocale}`);
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
