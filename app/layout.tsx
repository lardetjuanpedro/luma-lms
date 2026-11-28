import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { getBranding } from "@/lib/db/settings";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";

// The favicon (and other branding) is data-driven: the admin uploads it to
// Storage and stores the URL in settings/branding.faviconUrl, and this root
// layout reads it server-side on every request.
export async function generateMetadata(): Promise<Metadata> {
  const branding = await getBranding();
  return {
    title: {
      default: branding.siteName,
      template: `%s · ${branding.siteName}`,
    },
    description: branding.tagline,
    icons: branding.faviconUrl ? { icon: branding.faviconUrl } : undefined,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The middleware sets NEXT_LOCALE; use it for the initial <html lang>.
  const locale = (await cookies()).get("NEXT_LOCALE")?.value ?? DEFAULT_LOCALE;

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
