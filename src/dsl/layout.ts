import type { ELK, ElkNode } from "elkjs/lib/elk-api";
import type { AppEdge, AppNode, EdgePath } from "../types/diagram";
import { withEdgeData } from "../utils/edgeStyle";
import { iconFromCode } from "../utils/genericIcons";
import { sortParentsFirst } from "../utils/nodeOrder";
import { colorToHex } from "./colors";
import { buildElkGraph, labelOf, nodeId, shapeOf } from "./elkGraph";
import type { Direction, DslDiagram } from "./types";

export type FlowGraph = { nodes: AppNode[]; edges: AppEdge[] };

// elkjs is large, so it is only fetched once code mode is used.
let elk: Promise<ELK> | undefined;
const loadElk = () =>
  (elk ??= import("elkjs/lib/elk.bundled.js").then(
    ({ default: Elk }) => new Elk(),
  ));

// Connections leave and enter nodes along the flow direction.
const HANDLES: Record<Direction, [string, string]> = {
  right: ["right", "left"],
  down: ["bottom", "top"],
  left: ["left", "right"],
  up: ["top", "bottom"],
};

const DEFAULT_ZONE_COLOR = "blue";
const PATHS = new Set<EdgePath>(["elbow", "straight", "arc"]);

function positionsById(root: ElkNode) {
  const boxes = new Map<string, ElkNode>();
  const visit = (node: ElkNode) => {
    boxes.set(node.id, node);
    node.children?.forEach(visit);
  };
  root.children?.forEach(visit);
  return boxes;
}

export function toFlow(diagram: DslDiagram, laidOut: ElkNode): FlowGraph {
  const boxes = positionsById(laidOut);
  const nodes = diagram.nodes.map((n): AppNode => {
    const box = boxes.get(nodeId(n.name));
    const base = {
      id: nodeId(n.name),
      position: { x: box?.x ?? 0, y: box?.y ?? 0 },
      parentId: n.parent ? nodeId(n.parent) : undefined,
      // The code decides the nesting: dragging a node to the edge of its
      // group grows the group instead of moving the node out.
      expandParent: n.parent ? true : undefined,
    };
    const shape = shapeOf(n);
    if (!n.isGroup && shape)
      return {
        ...base,
        type: "shape",
        data: {
          label: labelOf(n),
          shape,
          color: n.props.color ? colorToHex(n.props.color) : undefined,
        },
      };
    if (!n.isGroup)
      return {
        ...base,
        type: "service",
        data: { label: labelOf(n), icon: iconFromCode(n.props.icon ?? "") },
      };
    return {
      ...base,
      type: "zone",
      style: { width: box?.width ?? 300, height: box?.height ?? 200 },
      data: {
        label: labelOf(n),
        color: colorToHex(n.props.color ?? DEFAULT_ZONE_COLOR),
      },
    };
  });

  const [sourceHandle, targetHandle] = HANDLES[diagram.direction];
  const edges = diagram.edges.map((e, i) => {
    const path = e.props.connectorStyle as EdgePath | undefined;
    return withEdgeData(
      {
        id: `dsl:e${i}`,
        source: nodeId(e.from),
        target: nodeId(e.to),
        sourceHandle,
        targetHandle,
      },
      {
        arrow: e.arrow,
        dashed: e.dashed,
        label: e.label,
        color: e.props.color ? colorToHex(e.props.color) : undefined,
        path: path && PATHS.has(path) ? path : "elbow",
      },
    );
  });

  return { nodes: sortParentsFirst(nodes), edges };
}

export async function layoutDiagram(diagram: DslDiagram): Promise<FlowGraph> {
  const laidOut = await (await loadElk()).layout(buildElkGraph(diagram));
  return toFlow(diagram, laidOut);
}
