import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getPageSchema } from "@/lib/db/pages";

// The public landing page is 100% data-driven: every literal, media embed and
// layout comes from the `pages/landing` schema, which admins edit in the
// /admin/designer visual builder. The schema is fetched server-side (SSR) and
// rendered with the craft.js-free BlockRenderer.
export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const schema = await getPageSchema("landing");
  const blocks = schema?.localeOverrides?.[locale] ?? schema?.blocks ?? [];

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        {blocks.length ? (
          <div className="space-y-8">
            <BlockRenderer blocks={blocks} />
          </div>
        ) : (
          <FallbackHero locale={locale} />
        )}
      </main>
    </div>
  );
}

// Shown only until the first seed/save; useful for a fresh clone.
async function FallbackHero({ locale }: { locale: string }) {
  const t = await getTranslations("landing");
  return (
    <section className="py-24 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900">
        {t("welcome", { defaultValue: "Welcome to Luma" })}
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
        {t("subtitle", {
          defaultValue: "A fully customisable learning platform.",
        })}
      </p>
      <div className="mt-8">
        <Link href="/courses" className="rounded-md bg-brand-600 px-8 py-3 font-medium text-white hover:bg-brand-700">
          {t("cta")}
        </Link>
      </div>
    </section>
  );
}
