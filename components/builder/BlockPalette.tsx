"use client";

// Left panel: block palette. Each item is a drag source (via craft.js's
// `connectors.create`) and can also be click-to-added to the canvas.

import { useEditor } from "@craftjs/core";
import { useTranslations } from "next-intl";
import {
  CraftButton,
  CraftContainer,
  CraftDriveDoc,
  CraftGithubImage,
  CraftRichText,
  CraftText,
  CraftYoutube,
} from "./blocks";

interface PaletteItem {
  label: string;
  icon: string;
  /** Stable resolver key (the BlockType string persisted in Firestore). */
  type: string;
  element: React.ReactElement;
}

const ITEMS: PaletteItem[] = [
  { label: "Text", icon: "Aa", type: "text", element: <CraftText /> },
  { label: "Rich text", icon: "¶", type: "richText", element: <CraftRichText /> },
  { label: "YouTube", icon: "▶", type: "youtube", element: <CraftYoutube /> },
  { label: "Google Drive", icon: "📄", type: "driveDoc", element: <CraftDriveDoc /> },
  { label: "GitHub image", icon: "🖼", type: "githubImage", element: <CraftGithubImage /> },
  { label: "Button", icon: "🔘", type: "button", element: <CraftButton /> },
  { label: "Container", icon: "▦", type: "container", element: <CraftContainer /> },
];

export function BlockPalette() {
  const { connectors, actions } = useEditor();
  const t = useTranslations("builder");

  return (
    <aside className="w-56 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-3">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {t("palette")}
      </h3>
      <div className="space-y-2">
        {ITEMS.map((item) => (
          <div
            key={item.label}
            ref={(el) => {
              if (el) connectors.create(el, item.element);
            }}
            onClick={() => actions.add({ type: item.type, props: {} }, "ROOT")}
            className="flex cursor-grab items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 active:cursor-grabbing"
          >
            <span className="w-4 text-center text-slate-400">{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>
    </aside>
  );
}
