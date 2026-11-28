import { NextRequest, NextResponse } from "next/server";
import { requireRole, ApiError } from "@/lib/auth/verify";
import { deleteUser, setUserRole } from "@/lib/db/users";
import { handleApiError } from "@/lib/api";
import type { Role } from "@/types";

export const runtime = "nodejs";

const ROLES: Role[] = ["admin", "teacher", "student"];

// Admin-only: change a user's role (Firestore + custom claim).
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ uid: string }> },
) {
  try {
    await requireRole(req, ["admin"]);
    const { uid } = await params;
    const { role } = await req.json();

    if (!ROLES.includes(role)) {
      throw new ApiError(400, "Invalid role");
    }

    await setUserRole(uid, role);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

// Admin-only: delete a user (Firestore + Firebase Auth).
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ uid: string }> },
) {
  try {
    await requireRole(req, ["admin"]);
    const { uid } = await params;
    await deleteUser(uid);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
