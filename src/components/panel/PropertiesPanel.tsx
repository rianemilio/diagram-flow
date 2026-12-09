import { FaTrash } from "react-icons/fa";
import { useReactFlow } from "@xyflow/react";
import type { AppEdge, AppNode } from "../../types/diagram";
import { EdgeProperties } from "./EdgeProperties";
import { NodeProperties } from "./NodeProperties";

const TITLES = {
  zone: "Zona",
  service: "Serviço",
  shape: "Forma",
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
    <aside className="absolute top-4 right-4 z-10 w-64 flex flex-col gap-4 p-4 rounded-lg bg-panel/95 border border-line shadow-xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-widest text-fg-muted">
          {TITLES[item.type ?? "diagram"]}
        </h2>
        <button
          title="Excluir (Delete)"
          onClick={() =>
            deleteElements(isEdge ? { edges: [item] } : { nodes: [item] })
          }
          className="p-1.5 rounded text-fg-subtle hover:text-red-400 hover:bg-red-500/10"
        >
          <FaTrash size={11} />
        </button>
      </div>
      {isEdge ? <EdgeProperties edge={item} /> : <NodeProperties node={item} />}
    </aside>
  );
};
