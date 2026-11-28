import type { BlockNode, BlockType } from "@/types";

// Converts between the clean, framework-agnostic BlockNode tree persisted in
// Firestore and craft.js's flat serialised node map (keyed by node id with a
// "ROOT" entry). The editor never leaks its internal format into the database.

interface CraftData {
  type: string | { resolvedName: string };
  isCanvas?: boolean;
  props?: Record<string, unknown>;
  nodes?: string[];
  parent?: string | null;
}

type CraftNodeMap = Record<string, { data: CraftData }>;

function resolveType(type: CraftData["type"]): string {
  return typeof type === "string" ? type : type?.resolvedName ?? "";
}

/** craft.js JSON string → BlockNode[] tree. */
export function craftJsonToTree(json: string): BlockNode[] {
  const map: CraftNodeMap = JSON.parse(json);

  const build = (id: string): BlockNode => {
    const node = map[id];
    return {
      id,
      type: resolveType(node.data.type) as BlockType,
      props: node.data.props ?? {},
      children: (node.data.nodes ?? []).map(build),
    };
  };

  const root = map["ROOT"];
  return (root?.data?.nodes ?? []).map(build);
}

/** BlockNode[] tree → craft.js JSON string (for the <Frame data={...}> prop). */
export function treeToCraftJson(tree: BlockNode[]): string {
  const map: Record<string, { data: CraftData }> = {
    ROOT: {
      data: {
        type: { resolvedName: "Frame" },
        isCanvas: true,
        props: {},
        nodes: [],
        parent: null,
      },
    },
  };

  let counter = 0;

  const add = (node: BlockNode, parentId: string) => {
    const id = node.id && !map[node.id] ? node.id : `node_${++counter}`;
    map[id] = {
      data: {
        type: { resolvedName: node.type },
        isCanvas: node.type === "container",
        props: node.props ?? {},
        nodes: [],
        parent: parentId,
      },
    };
    map[parentId].data.nodes!.push(id);
    (node.children ?? []).forEach((child) => add(child, id));
  };

  tree.forEach((node) => add(node, "ROOT"));
  return JSON.stringify(map);
}
