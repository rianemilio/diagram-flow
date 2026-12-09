import type { DiagramType } from "../types/diagram";
import { DEFAULT_SHAPE } from "../utils/shapes";
import type { DslDiagram } from "./types";

// In a flowchart a bare name is a step, so it gets the default shape the
// way Eraser draws it; names with an icon stay icons.
export function withTypeDefaults(
  diagram: DslDiagram,
  type: DiagramType,
): DslDiagram {
  if (type !== "flowchart") return diagram;
  return {
    ...diagram,
    nodes: diagram.nodes.map((n) =>
      n.isGroup || n.props.shape || n.props.icon
        ? n
        : { ...n, props: { ...n.props, shape: DEFAULT_SHAPE } },
    ),
  };
}
