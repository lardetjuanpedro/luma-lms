import "server-only";

// Server-side token verification. Used by every protected API route and Server
// Action. Role is NEVER trusted from the client: we verify the ID token with
// the Admin SDK and read the authoritative role from Firestore.

import { adminAuth, adminDb } from "@/lib/firebase/admin";
import type { Role } from "@/types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Verify a Firebase ID token, throwing a 401 ApiError when invalid/expired. */
export async function verifyIdToken(token: string) {
  try {
    return await adminAuth.verifyIdToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }
}

/** Read the authoritative role for a uid from Firestore. */
export async function getUserRole(uid: string): Promise<Role> {
  const snap = await adminDb.collection("users").doc(uid).get();
  const role = snap.data()?.role;
  if (!role) {
    throw new ApiError(403, "User has no role assigned");
  }
  return role as Role;
}

export interface Session {
  uid: string;
  email: string;
  role: Role;
}

/**
 * Resolve a session from an incoming API request's `Authorization: Bearer`
 * header. Throws ApiError(401/403) on failure — route handlers wrap calls in a
 * try/catch that maps ApiError.status to an HTTP response.
 */
export async function sessionFromRequest(req: Request): Promise<Session> {
  const header = req.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) {
    throw new ApiError(401, "Missing Authorization header");
  }
  const token = header.slice("Bearer ".length);
  const decoded = await verifyIdToken(token);
  const role = await getUserRole(decoded.uid);
  return { uid: decoded.uid, email: decoded.email ?? "", role };
}

/** Guard an API route: resolve session and require one of `roles`. */
export async function requireRole(req: Request, roles: Role[]): Promise<Session> {
  const session = await sessionFromRequest(req);
  if (!roles.includes(session.role)) {
    throw new ApiError(403, "Forbidden");
  }
  return session;
}
