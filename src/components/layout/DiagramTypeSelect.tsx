import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { DiagramType } from "../../types/diagram";
import { Select } from "../ui/Select";

const TYPES: { value: DiagramType; label: string }[] = [
  { value: "architecture", label: "Arquitetura" },
  { value: "flowchart", label: "Fluxograma" },
  { value: "sequence", label: "Sequência" },
  { value: "er", label: "ER" },
];

export function DiagramTypeSelect() {
  const diagramType = useDiagramStore((s) => s.diagramType);
  const setDiagramType = useDiagramStore((s) => s.setDiagramType);
  return (
    <Select
      value={diagramType}
      options={TYPES}
      onChange={setDiagramType}
      title="Tipo do diagrama"
      className="w-32"
    />
  );
}
