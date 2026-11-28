import { setRequestLocale } from "next-intl/server";
import { Designer } from "@/components/builder/Designer";
import { PageSwitcher } from "@/components/builder/PageSwitcher";
import { listPageIds } from "@/lib/db/pages";
import { getEnabledLocales, getSettings } from "@/lib/db/settings";

export const dynamic = "force-dynamic";

const KNOWN_PAGES = ["landing", "admin-dashboard", "teacher-dashboard", "student-dashboard"];

// The visual designer edits `pages/{pageId}` schemas. `?page=` selects which
// schema to edit; defaults to the landing page.
export default async function DesignerPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const sp = await searchParams;
  const existing = await listPageIds();
  const pageIds = Array.from(new Set([...KNOWN_PAGES, ...existing]));
  const pageId = sp.page && pageIds.includes(sp.page) ? sp.page : "landing";

  const settings = await getSettings();
  const locales = await getEnabledLocales();

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2">
        <span className="text-sm text-slate-500">Editing page</span>
        <PageSwitcher locale={locale} pages={pageIds} current={pageId} />
      </div>
      <div className="min-h-0 flex-1">
        <Designer
          pageId={pageId}
          defaultLocale={settings.i18n.defaultLocale}
          locales={locales}
        />
      </div>
    </div>
  );
}
