// SSR-safe renderer for page schemas. This runs inside Server Components (the
// public landing page and dashboards) and knows nothing about craft.js, so the
// entire editor stays out of the server bundle.

import type { BlockNode } from "@/types";
import {
  ButtonBlock,
  ContainerBlock,
  DriveDocBlock,
  GithubImageBlock,
  RichTextBlock,
  TextBlock,
  YoutubeBlock,
} from "./index";

export function BlockRenderer({ blocks }: { blocks: BlockNode[] }) {
  if (!blocks?.length) return null;
  return (
    <>
      {blocks.map((block) => (
        <RenderNode key={block.id} node={block} />
      ))}
    </>
  );
}

function RenderNode({ node }: { node: BlockNode }) {
  const props = node.props as Record<string, never>;

  switch (node.type) {
    case "text":
      return <TextBlock {...props} />;
    case "richText":
      return <RichTextBlock {...props} />;
    case "youtube":
      return <YoutubeBlock {...props} />;
    case "driveDoc":
      return <DriveDocBlock {...props} />;
    case "githubImage":
      return <GithubImageBlock {...props} />;
    case "button":
      return <ButtonBlock {...props} />;
    case "container":
      return (
        <ContainerBlock {...props}>
          {node.children?.length ? <BlockRenderer blocks={node.children} /> : null}
        </ContainerBlock>
      );
    default:
      return null;
  }
}
