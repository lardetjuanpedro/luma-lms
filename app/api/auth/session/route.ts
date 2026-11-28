import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ApiError, verifyIdToken } from "@/lib/auth/verify";
import { SESSION_COOKIE, getSession } from "@/lib/auth/session";
import { ensureUserOnSignIn } from "@/lib/db/users";
import { handleApiError } from "@/lib/api";

export const runtime = "nodejs";

// Read the current session from the httpOnly cookie (used by Server Components).
export async function GET() {
  try {
    const session = await getSession();
    return NextResponse.json({ session });
  } catch (error) {
    return handleApiError(error);
  }
}

// After Google sign-in the client POSTs its ID token here. The server verifies
// it, ensures the canonical user document exists (role: "student"), and mirrors
// the token into an httpOnly cookie so Server Components can authenticate.
export async function POST(req: NextRequest) {
  try {
    const header = req.headers.get("authorization");
    if (!header?.startsWith("Bearer ")) {
      throw new ApiError(401, "Missing Authorization header");
    }
    const token = header.slice("Bearer ".length);
    const decoded = await verifyIdToken(token);

    const user = await ensureUserOnSignIn({
      uid: decoded.uid,
      email: decoded.email ?? "",
      displayName: decoded.name ?? decoded.email ?? "User",
      photoURL: decoded.picture,
    });

    const store = await cookies();
    store.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.json({ role: user.role });
  } catch (error) {
    return handleApiError(error);
  }
}

// Clear the session cookie on sign-out.
export async function DELETE() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}
