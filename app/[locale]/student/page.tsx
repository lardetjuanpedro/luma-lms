import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { ProgressList } from "@/components/student/ProgressList";
import { CertificatesList } from "@/components/student/CertificatesList";
import { getPageSchema } from "@/lib/db/pages";
import { getSession } from "@/lib/auth/session";
import { listCoursesEnrolledIn } from "@/lib/db/courses";

export default async function StudentDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("student");

  const session = await getSession();
  const schema = await getPageSchema("student-dashboard");
  const blocks = schema?.localeOverrides?.[locale] ?? schema?.blocks ?? [];
  const courses = session ? await listCoursesEnrolledIn(session.uid) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {blocks.length ? (
        <div className="mb-8 space-y-8">
          <BlockRenderer blocks={blocks} />
        </div>
      ) : (
        <h1 className="mb-8 text-3xl font-bold text-slate-900">{t("title")}</h1>
      )}

      <h2 className="text-xl font-semibold text-slate-900">{t("myCourses")}</h2>
      {courses.length === 0 ? (
        <p className="mt-2 text-slate-500">{t("noCourses")}</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.id}`}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300"
            >
              <p className="font-medium text-slate-900">{course.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500">{course.description}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <ProgressList />
        <CertificatesList />
      </div>
    </div>
  );
}
