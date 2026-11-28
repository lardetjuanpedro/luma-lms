"use client";

// Browser Firebase SDK. Every module importing this is a client component.
// The Admin SDK is kept strictly out of the client bundle (see admin.ts).

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
};

// Fail fast during dev if the public env vars are missing.
if (typeof window !== "undefined") {
  for (const [key, value] of Object.entries(firebaseConfig)) {
    if (!value) {
      throw new Error(
        `Missing Firebase client config "${key}". Copy .env.example to .env.local and fill it in.`,
      );
    }
  }
}

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
