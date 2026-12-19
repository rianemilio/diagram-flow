import type { ELK, ElkNode } from "elkjs/lib/elk-api";
import type { AppEdge, AppNode, EdgePath } from "../types/diagram";
import { withEdgeData } from "../utils/edgeStyle";
import { iconFromCode } from "../utils/genericIcons";
import { sortParentsFirst } from "../utils/nodeOrder";
import { colorToHex } from "./colors";
import { buildElkGraph, labelOf, nodeId, shapeOf } from "./elkGraph";
import { obstaclesFor } from "./obstacles";
import type { DslDiagram } from "./types";
import type { Point, Rect } from "../utils/geometry";
import { routeOf } from "./routing";

export type FlowGraph = { nodes: AppNode[]; edges: AppEdge[] };

// elkjs is large, so it is only fetched once code mode is used.
let elk: Promise<ELK> | undefined;
const loadElk = () =>
  (elk ??= import("elkjs/lib/elk.bundled.js").then(
    ({ default: Elk }) => new Elk(),
  ));

const DEFAULT_ZONE_COLOR = "blue";
const PATHS = new Set<EdgePath>(["elbow", "straight", "arc"]);

// ELK positions children relative to their parent; rects are absolute.
function positionsById(root: ElkNode) {
  const boxes = new Map<string, ElkNode>();
  const rects = new Map<string, Rect>();
  const visit = (node: ElkNode, offset: Point) => {
    const x = offset.x + (node.x ?? 0);
    const y = offset.y + (node.y ?? 0);
    boxes.set(node.id, node);
    rects.set(node.id, {
      x,
      y,
      width: node.width ?? 0,
      height: node.height ?? 0,
    });
    node.children?.forEach((child) => visit(child, { x, y }));
  };
  root.children?.forEach((child) => visit(child, { x: 0, y: 0 }));
  return { boxes, rects };
}

export function toFlow(diagram: DslDiagram, laidOut: ElkNode): FlowGraph {
  const { boxes, rects } = positionsById(laidOut);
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
    if (!n.isGroup && n.columns)
      return {
        ...base,
        type: "table",
        data: {
          label: labelOf(n),
          columns: n.columns,
          color: n.props.color ? colorToHex(n.props.color) : undefined,
        },
      };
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

  const empty = { x: 0, y: 0, width: 0, height: 0 };
  const obstacles = obstaclesFor(diagram, rects);
  const edges = diagram.edges.map((e, i) => {
    const path = e.props.connectorStyle as EdgePath | undefined;
    const from = rects.get(nodeId(e.from)) ?? empty;
    const to = rects.get(nodeId(e.to)) ?? empty;
    const paired = diagram.edges.some(
      (o) => o.from === e.to && o.to === e.from,
    );
    const [sourceHandle, targetHandle, loop] = routeOf(
      diagram.direction,
      from,
      to,
      obstacles(e.from, e.to),
      paired,
    );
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
        offset: loop?.offset,
        sourceColumn: e.fromColumn,
        targetColumn: e.toColumn,
      },
    );
  });

  return { nodes: sortParentsFirst(nodes), edges };
}

export async function layoutDiagram(diagram: DslDiagram): Promise<FlowGraph> {
  const laidOut = await (await loadElk()).layout(buildElkGraph(diagram));
  return toFlow(diagram, laidOut);
}

// Where ELK puts every node, absolute and by node id: all a drawing of the
// diagram needs when it does not make canvas nodes.
export async function layoutRects(diagram: DslDiagram) {
  const laidOut = await (await loadElk()).layout(buildElkGraph(diagram));
  return positionsById(laidOut).rects;
}
