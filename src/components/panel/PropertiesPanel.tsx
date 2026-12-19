import { useReactFlow } from "@xyflow/react";
import type { AppEdge, AppNode } from "../../types/diagram";
import { EdgeProperties } from "./EdgeProperties";
import { NodeProperties } from "./NodeProperties";
import { PanelFrame } from "./PanelFrame";

const TITLES = {
  zone: "Zona",
  service: "Serviço",
  shape: "Forma",
  table: "Tabela",
  diagram: "Conexão",
};

// Shown for a single selected element; multi-selection keeps the canvas clear.
export const PropertiesPanel = ({
  nodes,
  edges,
}: {
  nodes: AppNode[];
  edges: AppEdge[];
}) => {
  const { deleteElements } = useReactFlow();
  const selected = [
    ...nodes.filter((n) => n.selected),
    ...edges.filter((e) => e.selected),
  ];
  if (selected.length !== 1) return null;
  const [item] = selected;
  const isEdge = "source" in item;

  return (
    <PanelFrame
      title={TITLES[item.type ?? "diagram"]}
      onDelete={() =>
        deleteElements(isEdge ? { edges: [item] } : { nodes: [item] })
      }
    >
      {isEdge ? <EdgeProperties edge={item} /> : <NodeProperties node={item} />}
    </PanelFrame>
  );
};
