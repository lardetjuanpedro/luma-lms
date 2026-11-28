import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes without conflicts (shadcn-style `cn`). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Build an absolute path under the current locale. */
export function localizePath(locale: string, path: string) {
  return `/${locale}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Tiny JSON error body helper used by every API route. */
export function jsonError(status: number, error: string) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Coerce a Firestore Timestamp / epoch-ms / Date into a JS Date. */
export function toDate(value: unknown): Date | null {
  if (value == null) return null;
  if (value instanceof Date) return value;
  if (typeof value === "number") return new Date(value);
  if (typeof value === "object" && "seconds" in (value as object)) {
    return new Date((value as { seconds: number }).seconds * 1000);
  }
  return null;
}

/** Human-readable date, tolerant of Timestamp | number | Date inputs. */
export function formatDate(value: unknown, locale = "en"): string {
  const date = toDate(value);
  return date
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date)
    : "";
}
