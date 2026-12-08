import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { Typeface } from "../../types/diagram";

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
    <select
      value={style.typeface}
      onChange={(e) =>
        setStyle({ ...style, typeface: e.target.value as Typeface })
      }
      title="Estilo do diagrama"
      className="px-2 py-1 text-xs rounded bg-canvas border border-line text-fg-muted"
    >
      {TYPEFACES.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
