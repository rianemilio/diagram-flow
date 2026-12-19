import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { DiagramType } from "../../types/diagram";
import { TYPE_LABELS } from "../../utils/diagramType";
import { Select } from "../ui/Select";

const TYPES = (Object.keys(TYPE_LABELS) as DiagramType[]).map((value) => ({
  value,
  label: TYPE_LABELS[value],
}));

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
