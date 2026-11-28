"use client";

// Client auth helpers. `authFetch` centralises attaching the Firebase ID token
// as `Authorization: Bearer <token>` to every privileged API call.

import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase/client";

/** Sign in with Google and return the resulting ID token (or null). */
export async function signInWithGoogle(): Promise<string | null> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const credential = await signInWithPopup(auth, provider);
  return credential.user.getIdToken();
}

/** Current user's fresh ID token. */
export async function getIdToken(): Promise<string | null> {
  const user = auth.currentUser;
  return user ? user.getIdToken() : null;
}

export function onAuthChange(callback: (uid: string | null) => void) {
  return onAuthStateChanged(auth, (user) => callback(user?.uid ?? null));
}

export async function signOut() {
  await firebaseSignOut(auth);
  // Clear the server-side session cookie too.
  await fetch("/api/auth/session", { method: "DELETE" });
}

export interface AuthFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

/**
 * Fetch an API route with the bearer token attached. JSON is used when a body
 * is supplied; pass FormData directly for file uploads.
 */
export async function authFetch(input: string, init: AuthFetchOptions = {}): Promise<Response> {
  const token = await getIdToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let body: BodyInit | undefined;
  if (init.body instanceof FormData) {
    body = init.body;
  } else if (init.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(init.body);
  }

  const res = await fetch(input, { ...init, headers, body });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error ?? `Request failed (${res.status})`);
  }
  return res;
}
