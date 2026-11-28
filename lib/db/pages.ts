import "server-only";

import { adminDb } from "@/lib/firebase/admin";
import type { PageSchema } from "@/types";

const PAGES = "pages";

export async function getPageSchema(pageId: string): Promise<PageSchema | null> {
  const snap = await adminDb.collection(PAGES).doc(pageId).get();
  if (!snap.exists) return null;
  return snap.data() as PageSchema;
}

export interface SavePageInput {
  locale: string;
  blocks: PageSchema["blocks"];
  defaultLocale: string;
}

/**
 * Persist a designer save. The default locale writes to `blocks`; every other
 * locale writes to `localeOverrides[locale]`. Rendering resolves
 * `localeOverrides[locale] ?? blocks` so untranslated pages fall back cleanly.
 */
export async function savePageSchema(pageId: string, input: SavePageInput, uid: string) {
  const ref = adminDb.collection(PAGES).doc(pageId);
  const data: Record<string, unknown> = { updatedAt: Date.now(), updatedBy: uid };

  if (input.locale === input.defaultLocale) {
    data.blocks = input.blocks;
  } else {
    data[`localeOverrides.${input.locale}`] = input.blocks;
  }

  await ref.set(data, { merge: true });
}

/** List every page id the designer can edit. */
export async function listPageIds(): Promise<string[]> {
  const snap = await adminDb.collection(PAGES).get();
  return snap.docs.map((d) => d.id);
}
