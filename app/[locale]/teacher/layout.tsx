import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getSession } from "@/lib/auth/session";
import { DashboardShell, type NavItem } from "@/components/dashboards/DashboardShell";

export default async function TeacherLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();
  if (!session || (session.role !== "teacher" && session.role !== "admin")) {
    redirect({ href: "/signin", locale });
  }

  const t = await getTranslations("teacher");
  const navItems: NavItem[] = [
    { href: "/teacher", label: t("title") },
    { href: "/teacher/courses", label: t("myCourses") },
  ];

  return <DashboardShell navItems={navItems}>{children}</DashboardShell>;
}
