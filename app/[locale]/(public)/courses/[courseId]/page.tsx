import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { CourseContent } from "@/components/courses/CourseContent";
import { EnrolButton } from "@/components/courses/EnrolButton";
import { getSession } from "@/lib/auth/session";
import {
  getCourse,
  listAllLectures,
  listExercises,
  listModules,
} from "@/lib/db/courses";

// Course detail. Content is gated server-side: only the owner, an admin, or an
// enrolled student (of a published course) can open the learning area.
export default async function CoursePage({
  params,
}: {
  params: Promise<{ locale: string; courseId: string }>;
}) {
  const { locale, courseId } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("courses");

  const course = await getCourse(courseId);
  if (!course) notFound();

  const session = await getSession();
  const isAdmin = session?.role === "admin";
  const isOwner = !!session && session.uid === course.ownerUid;
  const isEnrolled = !!session && course.enrolledStudentUids.includes(session.uid);

  // Drafts are visible only to staff.
  if (!course.published && !isAdmin && !isOwner) notFound();

  const modules = await listModules(courseId);
  const lectures = await listAllLectures(courseId);
  const exercises = await listExercises(courseId);

  const showContent = isAdmin || isOwner || isEnrolled;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-bold text-slate-900">{course.title}</h1>
        <p className="mt-2 max-w-3xl text-slate-600">{course.description}</p>

        <div className="mt-8">
          {!session ? (
            <p className="text-sm text-slate-500">
              {t("signInToEnrol", { defaultValue: "Sign in to enrol in this course." })}
            </p>
          ) : showContent ? (
            <CourseContent
              courseId={courseId}
              modules={modules}
              lectures={lectures}
              exercises={exercises}
              canManage={isAdmin || isOwner}
            />
          ) : (
            <EnrolButton courseId={courseId} />
          )}
        </div>
      </main>
    </div>
  );
}
