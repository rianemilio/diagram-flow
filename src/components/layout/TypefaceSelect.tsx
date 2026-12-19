import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { Typeface } from "../../types/diagram";
import { Select } from "../ui/Select";
import { setStatement } from "../../dsl/sequence/edit";
import { isCodeDrawn } from "../../utils/diagramType";

const TYPEFACES: { value: Typeface; label: string }[] = [
  { value: "clean", label: "Limpo" },
  { value: "mono", label: "Mono" },
  { value: "rough", label: "À mão" },
];

// Freeform's counterpart of the `typeface` statement in code mode.
export function TypefaceSelect() {
  const style = useDiagramStore((s) => s.style);
  const setStyle = useDiagramStore((s) => s.setStyle);
  return (
    <Select
      value={style.typeface}
      options={TYPEFACES}
      onChange={(typeface) => {
        // Diagrams drawn from code take their style from it: write it there.
        const { diagramType, source, editSource } = useDiagramStore.getState();
        if (isCodeDrawn(diagramType))
          editSource(setStatement(source, "typeface", typeface));
        else setStyle({ ...style, typeface });
      }}
      title="Estilo do diagrama"
    />
  );
}
