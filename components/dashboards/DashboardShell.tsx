import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getBranding } from "@/lib/db/settings";
import { SignOutButton } from "@/components/auth/SignOutButton";
import type { ReactNode } from "react";

export interface NavItem {
  href: string;
  label: string;
}

/** Shared dashboard chrome: slim top bar + role navigation. Pages render
 *  full-width content below, so the visual designer can use the whole canvas. */
export async function DashboardShell({
  navItems,
  children,
}: {
  navItems: NavItem[];
  children: ReactNode;
}) {
  const t = await getTranslations("nav");
  const branding = await getBranding();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 h-14 border-b border-slate-200 bg-white">
        <nav className="mx-auto flex h-full max-w-6xl items-center gap-1 px-4">
          <Link href="/" className="mr-3 text-lg font-bold text-brand-700">
            {branding.siteName}
          </Link>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              {item.label}
            </Link>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <Link href="/" className="text-sm text-slate-500 hover:text-slate-800">
              {t("home")}
            </Link>
            <SignOutButton />
          </div>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
