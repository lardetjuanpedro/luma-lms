import "server-only";

// Session helpers for Server Components. Server Components cannot read the
// `Authorization` header the client sends to API routes, so after sign-in we
// mirror the ID token into an httpOnly cookie (set by /api/auth/session).
// This is the secure, standard pattern for server-rendered RBAC.

import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase/admin";
import { getUserRole } from "@/lib/auth/verify";
import type { Role } from "@/types";

export const SESSION_COOKIE = "luma_session";

export interface Session {
  uid: string;
  email: string;
  role: Role;
}

/** Best-effort session lookup for Server Components; returns null when absent
 *  or invalid so callers can simply `redirect()` to the sign-in page. */
export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const role = await getUserRole(decoded.uid);
    return { uid: decoded.uid, email: decoded.email ?? "", role };
  } catch {
    return null;
  }
}

/** Return the session or null if the role is not permitted. */
export async function getSessionWithRole(roles: Role[]): Promise<Session | null> {
  const session = await getSession();
  if (!session || !roles.includes(session.role)) return null;
  return session;
}
