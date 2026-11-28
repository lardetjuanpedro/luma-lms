import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/verify";
import { createCourse } from "@/lib/db/courses";
import { handleApiError } from "@/lib/api";

export const runtime = "nodejs";

// Teacher/admin: create a course. `ownerUid` is pinned server-side from the
// verified token, so a teacher can never forge ownership.
export async function POST(req: NextRequest) {
  try {
    const session = await requireRole(req, ["teacher", "admin"]);
    const body = await req.json();

    const course = await createCourse(
      {
        title: String(body.title ?? "").trim(),
        description: String(body.description ?? "").trim(),
        published: body.published === true,
      },
      session.uid,
    );

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
