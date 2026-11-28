"use client";

// The visual designer. Orchestrates craft.js (Editor) with the palette, canvas,
// inspector and toolbar, and wires load/save to the /api/pages/[pageId] route.

import { useCallback, useEffect, useState } from "react";
import { Editor } from "@craftjs/core";
import { resolver } from "./blocks";
import { craftJsonToTree, treeToCraftJson } from "./serialize";
import { BlockPalette } from "./BlockPalette";
import { Canvas } from "./Canvas";
import { Inspector } from "./Inspector";
import { Toolbar } from "./Toolbar";
import { authFetch } from "@/lib/auth/client";
import { sanitizeHtml } from "@/lib/sanitize";
import type { BlockNode } from "@/types";

export interface DesignerProps {
  pageId: string;
  defaultLocale: string;
  locales: string[];
}

/** Sanitise admin-authored rich-text HTML before it reaches Firestore. */
function sanitizeTree(blocks: BlockNode[]): BlockNode[] {
  return blocks.map((block) => ({
    ...block,
    props:
      block.type === "richText"
        ? { ...block.props, html: sanitizeHtml((block.props.html as string) ?? "") }
        : block.props,
    children: block.children ? sanitizeTree(block.children) : undefined,
  }));
}

export function Designer({ pageId, defaultLocale, locales }: DesignerProps) {
  const [locale, setLocale] = useState(defaultLocale);
  const [craftJson, setCraftJson] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load a locale's block tree, then set `locale` + `craftJson` together so the
  // Editor remounts (via its key) with the matching data in the same render.
  const load = useCallback(
    async (nextLocale: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await authFetch(`/api/pages/${pageId}`);
        const schema = await res.json();
        const blocks: BlockNode[] =
          schema.localeOverrides?.[nextLocale] ?? schema.blocks ?? [];
        setCraftJson(treeToCraftJson(blocks));
        setLocale(nextLocale);
      } catch (e) {
        setError((e as Error).message);
        // Fall back to an empty canvas so the editor is still usable.
        setCraftJson(treeToCraftJson([]));
        setLocale(nextLocale);
      } finally {
        setLoading(false);
      }
    },
    [pageId],
  );

  useEffect(() => {
    void load(defaultLocale);
  }, [load, defaultLocale]);

  const handleSave = useCallback(
    async (serialized: string) => {
      setSaving(true);
      setError(null);
      try {
        const blocks = sanitizeTree(craftJsonToTree(serialized));
        await authFetch(`/api/pages/${pageId}`, {
          method: "PUT",
          body: { locale, blocks },
        });
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setSaving(false);
      }
    },
    [pageId, locale],
  );

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-slate-500">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <Editor key={`${pageId}:${locale}`} resolver={resolver}>
        <Toolbar
          locale={locale}
          locales={locales}
          saving={saving}
          error={error}
          onSave={handleSave}
          onLocaleChange={(l) => l !== locale && void load(l)}
        />
        <div className="flex flex-1 overflow-hidden">
          <BlockPalette />
          <Canvas data={craftJson} />
          <Inspector />
        </div>
      </Editor>
    </div>
  );
}
