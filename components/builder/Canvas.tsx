"use client";

// Centre canvas: the craft.js <Frame> drop target with a live preview. When a
// saved schema exists it is passed via `data`; otherwise a starter template is
// shown so admins never face an empty editor.

import { Element, Frame } from "@craftjs/core";
import { CraftContainer, CraftText } from "./blocks";

export function Canvas({ data }: { data?: string }) {
  return (
    <main className="flex-1 overflow-y-auto bg-slate-100 p-8">
      <div className="mx-auto min-h-full max-w-4xl rounded-lg bg-white p-2 shadow-sm">
        <Frame data={data}>
          <Element is={CraftContainer} canvas direction="column" padding={24}>
            <CraftText text="Your page headline" variant="h1" />
            <CraftText text="Drag blocks from the left, select one to edit its properties, then Save." variant="p" />
          </Element>
        </Frame>
      </div>
    </main>
  );
}
