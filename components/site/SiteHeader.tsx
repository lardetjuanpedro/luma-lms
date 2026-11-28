import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSession } from "@/lib/auth/session";
import { getBranding } from "@/lib/db/settings";
import { SignOutButton } from "@/components/auth/SignOutButton";

/** Shared header: brand, locale-aware nav, and auth-aware actions. */
export async function SiteHeader() {
  const t = await getTranslations("nav");
  const branding = await getBranding();
  const session = await getSession();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand-700">
          {branding.siteName}
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/courses" className="text-slate-600 hover:text-slate-900">
            {t("courses")}
          </Link>
          {session ? (
            <>
              <Link
                href={`/${session.role}`}
                className="font-medium text-slate-600 hover:text-slate-900"
              >
                {t(session.role)}
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link href="/signin" className="font-medium text-brand-700 hover:text-brand-800">
              {t("signIn")}
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
