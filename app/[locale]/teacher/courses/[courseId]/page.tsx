import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { TeacherCourseManager } from "@/components/teacher/TeacherCourseManager";
import { getSession } from "@/lib/auth/session";
import { getCourse } from "@/lib/db/courses";

export default async function TeacherCoursePage({
  params,
}: {
  params: Promise<{ locale: string; courseId: string }>;
}) {
  const { locale, courseId } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("teacher");

  const course = await getCourse(courseId);
  if (!course) notFound();

  const session = await getSession();
  const isAdmin = session?.role === "admin";
  const isOwner = !!session && session.uid === course.ownerUid;
  if (!isAdmin && !isOwner) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900">{course.title}</h1>
      <p className="mt-2 text-slate-600">{course.description}</p>
      <div className="mt-8">
        <TeacherCourseManager courseId={courseId} />
      </div>
    </div>
  );
}
