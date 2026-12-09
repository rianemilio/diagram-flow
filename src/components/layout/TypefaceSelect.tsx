import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { Typeface } from "../../types/diagram";
import { Select } from "../ui/Select";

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
      onChange={(typeface) => setStyle({ ...style, typeface })}
      title="Estilo do diagrama"
    />
  );
}
