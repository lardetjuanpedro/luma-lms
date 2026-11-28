import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/verify";
import { listUsers } from "@/lib/db/users";
import { handleApiError } from "@/lib/api";

export const runtime = "nodejs";

// Admin-only: list all users (id, email, name, role).
export async function GET(req: NextRequest) {
  try {
    await requireRole(req, ["admin"]);
    const users = await listUsers();
    return NextResponse.json(
      users.map((u) => ({
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        role: u.role,
      })),
    );
  } catch (error) {
    return handleApiError(error);
  }
}
