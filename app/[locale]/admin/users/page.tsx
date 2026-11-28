import { getTranslations, setRequestLocale } from "next-intl/server";
import { UserManager } from "@/components/admin/UserManager";

export default async function UsersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">{t("users")}</h1>
      <UserManager />
    </div>
  );
}
