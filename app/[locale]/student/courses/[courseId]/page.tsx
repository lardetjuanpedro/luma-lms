import { redirect } from "@/i18n/navigation";

// The student's course view is identical to the public course detail page, so
// redirect there (enrolment gating already happens server-side).
export default async function StudentCoursePage({
  params,
}: {
  params: Promise<{ locale: string; courseId: string }>;
}) {
  const { locale, courseId } = await params;
  redirect({ href: `/courses/${courseId}`, locale });
}
