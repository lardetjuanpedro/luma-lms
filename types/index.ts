// ---------------------------------------------------------------------------
// Shared domain types. Kept dependency-free so both client and server modules
// can import them without pulling in Firebase SDK types.
// ---------------------------------------------------------------------------

export type Role = "admin" | "teacher" | "student";

/** Firestore `Timestamp` serialises to `{ seconds, nanoseconds }`. */
export interface StoredTimestamp {
  seconds: number;
  nanoseconds: number;
}

// ── Users ──────────────────────────────────────────────────────────────────
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: Role;
  /** Course IDs the student is enrolled in. */
  enrolledCourses: string[];
  createdAt?: number;
  updatedAt?: number;
}

// ── Settings / branding / i18n ─────────────────────────────────────────────
export interface Branding {
  siteName: string;
  tagline?: string;
  logoUrl?: string;
  faviconUrl?: string;
  primaryColor?: string;
}

export interface I18nSettings {
  enabledLocales: string[];
  defaultLocale: string;
}

export interface Settings {
  branding: Branding;
  i18n: I18nSettings;
}

// ── Page schema (visual designer output) ───────────────────────────────────
export type BlockType =
  | "text"
  | "richText"
  | "youtube"
  | "driveDoc"
  | "githubImage"
  | "button"
  | "container";

/** A single node in the serialised block tree. */
export interface BlockNode {
  id: string;
  type: BlockType;
  props: Record<string, unknown>;
  children?: BlockNode[];
}

export interface PageSchema {
  pageId: string;
  /** Default-locale block tree. */
  blocks: BlockNode[];
  /** Per-locale overrides keyed by locale code, e.g. { es: [...], en: [...] }. */
  localeOverrides: Record<string, BlockNode[]>;
  updatedAt: number;
  updatedBy: string;
}

// ── Courses ────────────────────────────────────────────────────────────────
export interface Course {
  id: string;
  title: string;
  description: string;
  ownerUid: string;
  published: boolean;
  coverImageUrl?: string;
  enrolledStudentUids: string[];
  pendingEnrolments: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  order: number;
}

export type LectureType = "video" | "drive-doc" | "html-embed" | "exercise";

export interface Lecture {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  type: LectureType;
  order: number;
  /** `video`: YouTube video id. */
  videoId?: string;
  /** `drive-doc`: Google Drive file id (preview embed). */
  fileId?: string;
  /** `html-embed`: raw HTML/CSS/JS source, sanitised at render time. */
  code?: string;
  /** `exercise`: id of the linked exercise document. */
  exerciseId?: string;
}

export interface Exercise {
  id: string;
  courseId: string;
  title: string;
  instructions: string;
  points?: number;
}

// ── Progress / submissions ─────────────────────────────────────────────────
export type SubmissionStatus = "submitted" | "graded";

export interface Submission {
  id: string; // = exercise id
  uid: string;
  courseId: string;
  status: SubmissionStatus;
  answer?: string;
  score?: number | null;
  feedback?: string | null;
  submittedAt: number;
  gradedAt?: number;
}

// ── Forums ─────────────────────────────────────────────────────────────────
export interface ForumThread {
  id: string;
  courseId: string;
  title: string;
  authorUid: string;
  authorName: string;
  createdAt: number;
  lastPostAt: number;
}

export interface ForumPost {
  id: string;
  threadId: string;
  authorUid: string;
  authorName: string;
  body: string;
  createdAt: number;
}

// ── Chat ───────────────────────────────────────────────────────────────────
export interface ChatMessage {
  id: string;
  courseId: string;
  authorUid: string;
  authorName: string;
  text: string;
  createdAt: number;
}

// ── Certificates ───────────────────────────────────────────────────────────
export interface Certificate {
  id: string;
  courseId: string;
  uid: string;
  /** Snapshot values persisted at issue time so verification never depends on
   *  mutable course/user documents. */
  learnerName: string;
  courseTitle: string;
  issueDate: string; // ISO date
  issuedAt: number;
}

// ── Notifications ──────────────────────────────────────────────────────────
export interface Notification {
  id: string;
  recipientUid: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: number;
}
