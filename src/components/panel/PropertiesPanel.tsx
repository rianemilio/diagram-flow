import { useReactFlow } from "@xyflow/react";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { AppEdge, AppNode } from "../../types/diagram";
import { EdgeProperties } from "./EdgeProperties";
import { NodeProperties } from "./NodeProperties";
import { PanelFrame } from "./PanelFrame";
import { RelationProperties } from "../er/RelationProperties";
import { TableProperties } from "../er/TableProperties";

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
  const er = useDiagramStore((s) => s.diagramType === "er");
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
      {isEdge ? (
        er ? (
          <RelationProperties edge={item} />
        ) : (
          <EdgeProperties edge={item} />
        )
      ) : item.type === "table" ? (
        <TableProperties node={item} />
      ) : (
        <NodeProperties node={item} />
      )}
    </PanelFrame>
  );
};
