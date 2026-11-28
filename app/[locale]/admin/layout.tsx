import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getSession } from "@/lib/auth/session";
import { DashboardShell, type NavItem } from "@/components/dashboards/DashboardShell";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();
  if (!session || session.role !== "admin") {
    redirect({ href: "/signin", locale });
  }

  const t = await getTranslations("admin");
  const navItems: NavItem[] = [
    { href: "/admin", label: t("title") },
    { href: "/admin/designer", label: t("designer") },
    { href: "/admin/users", label: t("users") },
    { href: "/admin/settings", label: t("settings") },
  ];

  return <DashboardShell navItems={navItems}>{children}</DashboardShell>;
}
