import "server-only";

import { adminDb } from "@/lib/firebase/admin";
import type { Course, Exercise, Lecture, Module } from "@/types";

const COURSES = "courses";

// ── Courses ────────────────────────────────────────────────────────────────

export async function getCourse(courseId: string): Promise<Course | null> {
  const snap = await adminDb.collection(COURSES).doc(courseId).get();
  return snap.exists ? ({ id: snap.id, ...snap.data() } as Course) : null;
}

export async function listPublishedCourses(): Promise<Course[]> {
  const snap = await adminDb
    .collection(COURSES)
    .where("published", "==", true)
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course));
}

export async function listAllCourses(): Promise<Course[]> {
  const snap = await adminDb.collection(COURSES).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course));
}

export async function listCoursesOwnedBy(uid: string): Promise<Course[]> {
  const snap = await adminDb
    .collection(COURSES)
    .where("ownerUid", "==", uid)
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course));
}

export async function listCoursesEnrolledIn(uid: string): Promise<Course[]> {
  // enrolledStudentUids is an array; use array-contains to find membership.
  const snap = await adminDb
    .collection(COURSES)
    .where("enrolledStudentUids", "array-contains", uid)
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course));
}

export interface CreateCourseInput {
  title: string;
  description: string;
  published?: boolean;
  coverImageUrl?: string;
}

export async function createCourse(input: CreateCourseInput, ownerUid: string): Promise<Course> {
  const now = Date.now();
  const ref = adminDb.collection(COURSES).doc();
  const course: Omit<Course, "id"> = {
    title: input.title,
    description: input.description,
    ownerUid,
    published: input.published ?? false,
    coverImageUrl: input.coverImageUrl,
    enrolledStudentUids: [],
    pendingEnrolments: [],
    createdAt: now,
    updatedAt: now,
  };
  await ref.set(course);
  return { id: ref.id, ...course };
}

export async function updateCourse(
  courseId: string,
  patch: Partial<Pick<Course, "title" | "description" | "published" | "coverImageUrl">>,
) {
  await adminDb
    .collection(COURSES)
    .doc(courseId)
    .set({ ...patch, updatedAt: Date.now() }, { merge: true });
}

export async function deleteCourse(courseId: string) {
  await adminDb.collection(COURSES).doc(courseId).delete();
}

// ── Modules & lectures ─────────────────────────────────────────────────────

export async function listModules(courseId: string): Promise<Module[]> {
  const snap = await adminDb
    .collection(`${COURSES}/${courseId}/modules`)
    .orderBy("order")
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Module));
}

export async function listLectures(courseId: string, moduleId: string): Promise<Lecture[]> {
  const snap = await adminDb
    .collection(`${COURSES}/${courseId}/modules/${moduleId}/lectures`)
    .orderBy("order")
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Lecture));
}

export async function listAllLectures(courseId: string): Promise<Lecture[]> {
  const modules = await listModules(courseId);
  const lectures = await Promise.all(
    modules.map((m) => listLectures(courseId, m.id)),
  );
  return lectures.flat();
}

// ── Exercises ──────────────────────────────────────────────────────────────

export async function listExercises(courseId: string): Promise<Exercise[]> {
  const snap = await adminDb.collection(`${COURSES}/${courseId}/exercises`).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Exercise));
}
