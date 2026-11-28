/* eslint-disable no-console */
// ---------------------------------------------------------------------------
// One-off seed script. Creates the initial admin (from ADMIN_EMAIL), a sample
// landing page schema, dashboard schemas, and a demo course with a module,
// lectures and an exercise.
//
// Usage:  npm run seed          (reads .env.local / .env)
// ---------------------------------------------------------------------------

import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "dotenv";

// Prefer .env.local (Next.js convention), then .env.
for (const file of [".env.local", ".env"]) {
  const path = resolve(process.cwd(), file);
  if (existsSync(path)) {
    config({ path });
    break;
  }
}

import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function serviceAccount(): object {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY is not set");
  return JSON.parse(raw);
}

const app = getApps().length
  ? getApps()[0]!
  : initializeApp({
      credential: cert(serviceAccount()),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });

const adminAuth = getAuth(app);
const adminDb = getFirestore(app);

async function bootstrapAdmin(): Promise<string | null> {
  const email = process.env.ADMIN_EMAIL;
  if (!email) {
    console.warn("⚠ ADMIN_EMAIL not set — skipping admin bootstrap.");
    return null;
  }
  const record = await adminAuth.getUserByEmail(email);
  await adminDb.collection("users").doc(record.uid).set(
    {
      uid: record.uid,
      email: record.email ?? email,
      displayName: record.displayName ?? email,
      role: "admin",
      enrolledCourses: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    { merge: true },
  );
  await adminAuth.setCustomUserClaims(record.uid, { role: "admin" });
  console.log(`✓ Admin bootstrapped: ${email} (${record.uid})`);
  return record.uid;
}

async function seedSettings() {
  await adminDb.collection("settings").doc("app").set(
    {
      branding: {
        siteName: "Luma",
        tagline: "Learn without limits",
      },
      i18n: {
        enabledLocales: ["en", "es"],
        defaultLocale: process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "en",
      },
    },
    { merge: true },
  );
  console.log("✓ Settings seeded");
}

async function seedPage(
  pageId: string,
  blocks: unknown[],
  localeOverrides: Record<string, unknown[]> = {},
) {
  await adminDb.collection("pages").doc(pageId).set({
    pageId,
    blocks,
    localeOverrides,
    updatedAt: Date.now(),
    updatedBy: "seed",
  });
  console.log(`✓ Page schema seeded: pages/${pageId}`);
}

async function seedPages() {
  const landing = [
    {
      id: "hero-container",
      type: "container",
      props: { direction: "column", columns: 1, gap: 24, padding: 48 },
      children: [
        { id: "hero-title", type: "text", props: { text: "Learn without limits", variant: "h1", align: "center" } },
        {
          id: "hero-subtitle",
          type: "text",
          props: { text: "A fully customisable learning platform, built block by block.", variant: "p", align: "center" },
        },
        { id: "hero-video", type: "youtube", props: { videoId: "dQw4w9WgXcQ" } },
        { id: "hero-cta", type: "button", props: { label: "Browse courses", href: "/courses", variant: "primary" } },
      ],
    },
  ];
  await seedPage("landing", landing);

  await seedPage("admin-dashboard", [
    { id: "a1", type: "text", props: { text: "Admin dashboard", variant: "h1" } },
    { id: "a2", type: "text", props: { text: "Manage users, pages, settings and courses from here.", variant: "p" } },
  ]);

  await seedPage("teacher-dashboard", [
    { id: "t1", type: "text", props: { text: "Teacher dashboard", variant: "h1" } },
    { id: "t2", type: "text", props: { text: "Create courses and grade your students.", variant: "p" } },
  ]);

  await seedPage("student-dashboard", [
    { id: "s1", type: "text", props: { text: "Student dashboard", variant: "h1" } },
    { id: "s2", type: "text", props: { text: "Your courses, progress and certificates.", variant: "p" } },
  ]);
}

async function seedCourse(ownerUid: string | null) {
  const uid = ownerUid ?? "seed-admin";
  const courseRef = adminDb.collection("courses").doc();
  const courseId = courseRef.id;

  await courseRef.set({
    title: "Introduction to the platform",
    description: "A demo course showing modules, lectures, exercises, forum and chat.",
    ownerUid: uid,
    published: true,
    enrolledStudentUids: [],
    pendingEnrolments: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });

  const moduleRef = adminDb.collection(`courses/${courseId}/modules`).doc();
  const moduleId = moduleRef.id;
  await moduleRef.set({ courseId, title: "Module 1 — Getting started", order: 1 });

  await adminDb
    .collection(`courses/${courseId}/modules/${moduleId}/lectures`)
    .doc()
    .set({ courseId, moduleId, title: "Welcome video", type: "video", videoId: "dQw4w9WgXcQ", order: 1 });

  await adminDb
    .collection(`courses/${courseId}/modules/${moduleId}/lectures`)
    .doc()
    .set({
      courseId,
      moduleId,
      title: "Interactive HTML demo",
      type: "html-embed",
      code: "<h1 style='font-family:sans-serif'>Hello from a sandboxed lecture!</h1><p>This HTML/CSS/JS runs inside a sandboxed iframe.</p>",
      order: 2,
    });

  await adminDb.collection(`courses/${courseId}/exercises`).doc().set({
    courseId,
    title: "First exercise",
    instructions: "Write a short paragraph about what you learned.",
    points: 10,
  });

  console.log(`✓ Demo course seeded: courses/${courseId}`);
}

async function main() {
  console.log("Seeding…");
  const adminUid = await bootstrapAdmin();
  await seedSettings();
  await seedPages();
  await seedCourse(adminUid);
  console.log("✓ Seed complete.");
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
