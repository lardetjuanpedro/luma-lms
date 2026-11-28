"use client";

// craft.js block definitions. Each block is a thin, editable wrapper around the
// shared presentational component in components/blocks, wired to craft.js's
// connector so it can be dragged, selected and re-rendered by the inspector.

import { useNode } from "@craftjs/core";
import { cn } from "@/lib/utils";
import {
  ButtonBlock,
  ContainerBlock,
  DriveDocBlock,
  GithubImageBlock,
  RichTextBlock,
  TextBlock,
  YoutubeBlock,
} from "@/components/blocks";

/** Shared connector + selection styling for all canvas blocks. */
function useEditable() {
  const { connectors, selected, id } = useNode((node) => ({
    selected: node.events.selected,
    id: node.id,
  }));
  // `node.events.selected` is a Set<string> of selected node ids in craft.js.
  const isSelected =
    selected instanceof Set ? selected.has(id) : Boolean(selected);
  return {
    ref: (el: HTMLElement | null) => {
      if (el) connectors.connect(connectors.drag(el));
    },
    selected: isSelected,
  };
}

// ── Text ───────────────────────────────────────────────────────────────────
export function CraftText(props: Record<string, unknown>) {
  const { ref, selected } = useEditable();
  return (
    <div ref={ref} className={cn("relative", selected && "ring-2 ring-brand-500 rounded")}>
      <TextBlock {...(props as never)} />
    </div>
  );
}
CraftText.craft = {
  displayName: "Text",
  props: { text: "Double-click to edit this text", variant: "p", align: "left" },
};

// ── Rich text ──────────────────────────────────────────────────────────────
export function CraftRichText(props: Record<string, unknown>) {
  const { ref, selected } = useEditable();
  return (
    <div ref={ref} className={cn("relative", selected && "ring-2 ring-brand-500 rounded")}>
      <RichTextBlock {...(props as never)} />
    </div>
  );
}
CraftRichText.craft = {
  displayName: "Rich text",
  props: { html: "<h2>Rich text block</h2><p>Edit the HTML in the inspector.</p>" },
};

// ── YouTube ────────────────────────────────────────────────────────────────
export function CraftYoutube(props: Record<string, unknown>) {
  const { ref, selected } = useEditable();
  return (
    <div ref={ref} className={cn("relative", selected && "ring-2 ring-brand-500 rounded")}>
      <YoutubeBlock {...(props as never)} />
    </div>
  );
}
CraftYoutube.craft = { displayName: "YouTube", props: { videoId: "dQw4w9WgXcQ" } };

// ── Google Drive ───────────────────────────────────────────────────────────
export function CraftDriveDoc(props: Record<string, unknown>) {
  const { ref, selected } = useEditable();
  return (
    <div ref={ref} className={cn("relative", selected && "ring-2 ring-brand-500 rounded")}>
      <DriveDocBlock {...(props as never)} />
    </div>
  );
}
CraftDriveDoc.craft = { displayName: "Google Drive", props: { fileId: "" } };

// ── GitHub image ───────────────────────────────────────────────────────────
export function CraftGithubImage(props: Record<string, unknown>) {
  const { ref, selected } = useEditable();
  return (
    <div ref={ref} className={cn("relative", selected && "ring-2 ring-brand-500 rounded")}>
      <GithubImageBlock {...(props as never)} />
    </div>
  );
}
CraftGithubImage.craft = {
  displayName: "GitHub image",
  props: { src: "", alt: "" },
};

// ── Button ─────────────────────────────────────────────────────────────────
export function CraftButton(props: Record<string, unknown>) {
  const { ref, selected } = useEditable();
  return (
    <div ref={ref} className={cn("relative inline-block", selected && "ring-2 ring-brand-500 rounded")}>
      <ButtonBlock {...(props as never)} />
    </div>
  );
}
CraftButton.craft = {
  displayName: "Button",
  props: { label: "Get started", href: "#", variant: "primary" },
};

// ── Container (layout wrapper / drop target) ───────────────────────────────
export function CraftContainer(props: Record<string, unknown> & { children?: React.ReactNode }) {
  const { ref, selected } = useEditable();
  return (
    <div ref={ref} className={cn("relative", selected && "ring-2 ring-brand-500 rounded")}>
      <ContainerBlock {...(props as never)}>{props.children}</ContainerBlock>
    </div>
  );
}
CraftContainer.craft = {
  displayName: "Container",
  isCanvas: true, // accept drops inside
  props: { direction: "column", columns: 2, gap: 16, padding: 16 },
};

// Resolver keys are the stable `BlockType` strings persisted in Firestore.
export const resolver = {
  text: CraftText,
  richText: CraftRichText,
  youtube: CraftYoutube,
  driveDoc: CraftDriveDoc,
  githubImage: CraftGithubImage,
  button: CraftButton,
  container: CraftContainer,
};
