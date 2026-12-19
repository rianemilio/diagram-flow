import type { DiagramType } from "../types/diagram";

// Sequence and ER diagrams are drawn from their code in both modes: the
// canvas edits rewrite the code, so freeform and code mode show one
// diagram. The other types keep the canvas as the truth in freeform.
export const isCodeDrawn = (type: DiagramType) =>
  type === "sequence" || type === "er";

// The names of the types, in the order they are offered.
export const TYPE_LABELS: Record<DiagramType, string> = {
  architecture: "Arquitetura",
  flowchart: "Fluxograma",
  sequence: "Sequência",
  er: "ER",
};
