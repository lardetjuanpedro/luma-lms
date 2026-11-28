import { getTranslations, setRequestLocale } from "next-intl/server";
import { TeacherCourseList } from "@/components/teacher/TeacherCourseList";
import { getSession } from "@/lib/auth/session";
import { listCoursesOwnedBy } from "@/lib/db/courses";

export default async function TeacherCoursesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("teacher");

  const session = await getSession();
  const courses = session ? await listCoursesOwnedBy(session.uid) : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">{t("myCourses")}</h1>
      <TeacherCourseList courses={courses} />
    </div>
  );
}
