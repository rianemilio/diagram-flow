import type { ElkExtendedEdge, ElkNode } from "elkjs/lib/elk-api";
import type { Direction, DslDiagram, DslNode } from "./types";
import { isShape, shapeSize, type Shape } from "../utils/shapes";
import type { Rect } from "../utils/geometry";
import { tableSize } from "./er/size";

export const nodeId = (name: string) => `dsl:${name}`;

export const labelOf = (node: DslNode) => node.props.label ?? node.name;

// Rough text metrics for the 12px node labels: ELK only needs sizes to
// space things out, React Flow measures the real nodes afterwards.
const textWidth = (text: string, charWidth = 7) => text.length * charWidth;

// A node the code gives a valid shape to is drawn as that shape.
export const shapeOf = (node: DslNode): Shape | undefined => {
  const { shape } = node.props;
  return shape !== undefined && isShape(shape) ? shape : undefined;
};

export function nodeSize(node: DslNode) {
  const label = labelOf(node);
  if (node.columns) return tableSize(label, node.columns);
  const shape = shapeOf(node);
  if (shape) return shapeSize(shape, label);
  if (node.props.icon)
    return { width: Math.max(72, textWidth(label) + 8), height: 76 };
  return { width: Math.max(80, textWidth(label) + 32), height: 40 };
}

const ELK_DIRECTIONS: Record<Direction, string> = {
  right: "RIGHT",
  down: "DOWN",
  left: "LEFT",
  up: "UP",
};

// The name tab in a zone's top-left corner (ZoneNode): px-3 around
// text-xs, about 26px tall. Connections looping around must not cross it.
export const zoneTab = (zone: Rect, node: DslNode): Rect => ({
  x: zone.x,
  y: zone.y,
  width: textWidth(labelOf(node)) + 24,
  height: 26,
});

// Room for the zone's label tab at the top.
const GROUP_PADDING = "[top=48,left=24,bottom=24,right=24]";

// ELK reads spacing from each group's own options, not its ancestors',
// so groups repeat them; without that, rows inside a zone sit so close
// that a connection between them has to curl.
const SPACING = {
  "elk.spacing.nodeNode": "40",
  "elk.layered.spacing.nodeNodeBetweenLayers": "70",
  "elk.spacing.edgeNode": "24",
};

export function buildElkGraph(diagram: DslDiagram): ElkNode {
  const childrenOf = (parent?: string): ElkNode[] =>
    diagram.nodes
      .filter((n) => n.parent === parent)
      .map((n) =>
        n.isGroup
          ? {
              id: nodeId(n.name),
              layoutOptions: { ...SPACING, "elk.padding": GROUP_PADDING },
              children: childrenOf(n.name),
            }
          : { id: nodeId(n.name), ...nodeSize(n) },
      );

  const edges: ElkExtendedEdge[] = diagram.edges.map((e, i) => ({
    id: `e${i}`,
    sources: [nodeId(e.from)],
    targets: [nodeId(e.to)],
    labels: e.label
      ? [{ text: e.label, width: textWidth(e.label, 6.5) + 12, height: 18 }]
      : undefined,
  }));

  return {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": ELK_DIRECTIONS[diagram.direction],
      "elk.hierarchyHandling": "INCLUDE_CHILDREN",
      "elk.edgeRouting": "ORTHOGONAL",
      ...SPACING,
      "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF",
    },
    children: childrenOf(undefined),
    edges,
  };
}
