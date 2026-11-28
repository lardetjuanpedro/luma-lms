import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteHeader } from "@/components/site/SiteHeader";
import { CourseCard, type CourseCardData } from "@/components/courses/CourseCard";
import { listPublishedCourses } from "@/lib/db/courses";

// Public course catalogue: queries `published == true` server-side, so drafts
// are never leaked to anonymous visitors.
export default async function CoursesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("courses");

  const courses = await listPublishedCourses();
  const cards: CourseCardData[] = courses.map((c) => ({
    id: c.id,
    title: c.title,
    description: c.description,
    coverImageUrl: c.coverImageUrl,
    enrolledStudentUids: c.enrolledStudentUids,
    pendingEnrolments: c.pendingEnrolments,
  }));

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="mb-6 text-3xl font-bold text-slate-900">{t("title")}</h1>
        {cards.length === 0 ? (
          <p className="text-slate-500">{t("empty")}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
