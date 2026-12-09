import { useDiagramStore } from "./useDiagramStore";
import { toDsl } from "../dsl/serializer";

// The code as the user would write it: the editor's text in code mode,
// or the code generated from the canvas in freeform.
export function currentCode() {
  const { mode, source, nodes, edges, style, diagramType } =
    useDiagramStore.getState();
  return mode === "code" || diagramType === "sequence"
    ? source
    : toDsl(nodes, edges, style);
}
