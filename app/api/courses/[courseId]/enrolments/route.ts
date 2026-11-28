import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requireRole, ApiError } from "@/lib/auth/verify";
import { adminDb } from "@/lib/firebase/admin";
import { getCourse } from "@/lib/db/courses";
import { handleApiError } from "@/lib/api";

export const runtime = "nodejs";

// Enrolment request / approval / rejection. The server verifies the caller's
// role (and ownership for teachers) and performs the array transitions
// atomically — students can never write course documents directly.
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> },
) {
  try {
    const { courseId } = await params;
    const { action, uid } = await req.json();

    if (action === "request") {
      const session = await requireRole(req, ["student"]);
      const course = await getCourse(courseId);
      if (!course) throw new ApiError(404, "Course not found");
      if (course.enrolledStudentUids.includes(session.uid)) {
        throw new ApiError(409, "Already enrolled");
      }
      if (course.pendingEnrolments.includes(session.uid)) {
        throw new ApiError(409, "Enrolment already pending");
      }
      await adminDb
        .collection("courses")
        .doc(courseId)
        .update({ pendingEnrolments: FieldValue.arrayUnion(session.uid) });
      return NextResponse.json({ ok: true });
    }

    if (action === "approve" || action === "reject") {
      const session = await requireRole(req, ["teacher", "admin"]);
      if (!uid) throw new ApiError(400, "Missing uid");

      // A teacher may only manage enrolments for courses they own.
      if (session.role === "teacher") {
        const course = await getCourse(courseId);
        if (!course || course.ownerUid !== session.uid) {
          throw new ApiError(403, "You do not own this course");
        }
      }

      if (action === "approve") {
        await adminDb
          .collection("courses")
          .doc(courseId)
          .update({
            pendingEnrolments: FieldValue.arrayRemove(uid),
            enrolledStudentUids: FieldValue.arrayUnion(uid),
          });
      } else {
        await adminDb
          .collection("courses")
          .doc(courseId)
          .update({ pendingEnrolments: FieldValue.arrayRemove(uid) });
      }
      return NextResponse.json({ ok: true });
    }

    throw new ApiError(400, "Unknown action");
  } catch (error) {
    return handleApiError(error);
  }
}
