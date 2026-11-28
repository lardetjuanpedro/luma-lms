import "server-only";

import { adminAuth, adminDb } from "@/lib/firebase/admin";
import type { Role, User } from "@/types";

const USERS = "users";

export async function getUser(uid: string): Promise<User | null> {
  const snap = await adminDb.collection(USERS).doc(uid).get();
  return snap.exists ? (snap.data() as User) : null;
}

export async function listUsers(): Promise<User[]> {
  const snap = await adminDb.collection(USERS).orderBy("displayName").get();
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() } as User));
}

/**
 * Create the canonical user document on first sign-in. Runs on the server via
 * /api/auth/session so the `student` role cannot be spoofed by the client.
 * Idempotent: returns the existing document if present.
 */
export async function ensureUserOnSignIn(input: {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}): Promise<User> {
  const ref = adminDb.collection(USERS).doc(input.uid);
  const existing = await ref.get();
  if (existing.exists) return existing.data() as User;

  const user: User = {
    uid: input.uid,
    email: input.email,
    displayName: input.displayName,
    photoURL: input.photoURL,
    role: "student",
    enrolledCourses: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  await ref.set(user);
  return user;
}

/**
 * Change a user's role. Writes Firestore (authoritative for rules) AND sets the
 * `role` custom claim so the change propagates to ID tokens / security rules as
 * soon as the token refreshes. Only the Admin SDK can do both atomically.
 */
export async function setUserRole(uid: string, role: Role): Promise<void> {
  await adminDb.collection(USERS).doc(uid).set(
    { role, updatedAt: Date.now() },
    { merge: true },
  );
  await adminAuth.setCustomUserClaims(uid, { role });
}

export async function deleteUser(uid: string): Promise<void> {
  await adminDb.collection(USERS).doc(uid).delete();
  try {
    await adminAuth.deleteUser(uid);
  } catch {
    // Auth record may already be gone; the Firestore delete is what matters.
  }
}

/**
 * Bootstrap the first admin from ADMIN_EMAIL. Queries Firebase Auth for the
 * email, then grants the role. Used by scripts/seed.ts and, optionally, by a
 * one-off protected route.
 */
export async function bootstrapAdminFromEmail(email: string): Promise<{ uid: string; created: boolean }> {
  if (!email) throw new Error("ADMIN_EMAIL is not set");
  const record = await adminAuth.getUserByEmail(email);
  const uid = record.uid;
  const existing = await getUser(uid);
  const alreadyAdmin = existing?.role === "admin";
  if (!alreadyAdmin) {
    await setUserRole(uid, "admin");
  }
  return { uid, created: !alreadyAdmin };
}
