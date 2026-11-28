import { getTranslations, setRequestLocale } from "next-intl/server";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getPageSchema } from "@/lib/db/pages";
import { listAllCourses } from "@/lib/db/courses";
import { listUsers } from "@/lib/db/users";
import { adminDb } from "@/lib/firebase/admin";

// Admin dashboard: renders the `pages/admin-dashboard` schema (so admins can
// rearrange the welcome/hero via the designer) plus live overview stats.
export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");

  const schema = await getPageSchema("admin-dashboard");
  const blocks = schema?.localeOverrides?.[locale] ?? schema?.blocks ?? [];

  const [users, courses, certSnap] = await Promise.all([
    listUsers(),
    listAllCourses(),
    adminDb.collection("certificates").get(),
  ]);

  const stats = [
    { label: t("totalUsers"), value: users.length },
    { label: t("totalCourses"), value: courses.length },
    { label: t("totalCertificates"), value: certSnap.size },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {blocks.length ? (
        <div className="mb-8 space-y-8">
          <BlockRenderer blocks={blocks} />
        </div>
      ) : (
        <h1 className="mb-8 text-3xl font-bold text-slate-900">{t("title")}</h1>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-slate-500">{s.label}</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold text-slate-900">{s.value}</CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <QuickLink href="/admin/designer" label={t("designer")} />
        <QuickLink href="/admin/users" label={t("users")} />
        <QuickLink href="/admin/settings" label={t("settings")} />
      </div>
    </div>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-slate-200 bg-white p-4 font-medium text-brand-700 shadow-sm transition hover:border-brand-300 hover:bg-brand-50"
    >
      {label} →
    </Link>
  );
}
