import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { getPageSchema } from "@/lib/db/pages";
import { getSession } from "@/lib/auth/session";
import { listCoursesOwnedBy } from "@/lib/db/courses";

export default async function TeacherDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("teacher");

  const session = await getSession();
  const schema = await getPageSchema("teacher-dashboard");
  const blocks = schema?.localeOverrides?.[locale] ?? schema?.blocks ?? [];
  const courses = session ? await listCoursesOwnedBy(session.uid) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {blocks.length ? (
        <div className="mb-8 space-y-8">
          <BlockRenderer blocks={blocks} />
        </div>
      ) : (
        <h1 className="mb-8 text-3xl font-bold text-slate-900">{t("title")}</h1>
      )}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">{t("myCourses")}</h2>
        <Link href="/teacher/courses" className="text-sm font-medium text-brand-700 hover:underline">
          {t("newCourse")} →
        </Link>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <Link
            key={course.id}
            href={`/teacher/courses/${course.id}`}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300"
          >
            <p className="font-medium text-slate-900">{course.title}</p>
            <p className="mt-1 text-sm text-slate-500">
              {course.enrolledStudentUids.length} ·{" "}
              {course.published ? "published" : "draft"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
