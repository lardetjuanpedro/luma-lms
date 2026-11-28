import { NextRequest } from "next/server";
import { requireRole, ApiError } from "@/lib/auth/verify";
import { getCourse } from "@/lib/db/courses";
import { getBranding } from "@/lib/db/settings";
import { isCourseCompleted, issueCertificate } from "@/lib/certificates";
import { handleApiError } from "@/lib/api";

// @react-pdf/renderer needs the Node.js runtime (never Edge).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Generate a certificate PDF. The certificate document is persisted BEFORE the
// PDF is rendered, so it remains verifiable even if the course changes later.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> },
) {
  try {
    const { courseId } = await params;
    const session = await requireRole(req, ["student", "teacher", "admin"]);

    const course = await getCourse(courseId);
    if (!course) throw new ApiError(404, "Course not found");

    if (session.role === "student" && !course.enrolledStudentUids.includes(session.uid)) {
      throw new ApiError(403, "You must be enrolled in this course");
    }

    const completed = await isCourseCompleted(session.uid, courseId);
    if (!completed) {
      throw new ApiError(400, "Course requirements not yet completed");
    }

    const branding = await getBranding();
    const { pdf } = await issueCertificate({
      uid: session.uid,
      courseId,
      courseTitle: course.title,
      issuerName: branding.siteName,
    });

    return new Response(pdf as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="certificate-${courseId}.pdf"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
