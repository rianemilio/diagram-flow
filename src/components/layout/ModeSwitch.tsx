import { FaCode, FaPen, FaSyncAlt } from "react-icons/fa";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { EditorMode } from "../../types/diagram";
import { TypefaceSelect } from "./TypefaceSelect";

const MODES: {
  value: EditorMode;
  label: string;
  Icon: typeof FaPen;
  title: string;
}[] = [
  {
    value: "freeform",
    label: "Livre",
    Icon: FaPen,
    title: "Desenhar e editar direto no canvas",
  },
  {
    value: "code",
    label: "Código",
    Icon: FaCode,
    title: "Escrever o diagrama como código, com layout automático",
  },
];

export const ModeSwitch = ({
  onResetLayout,
}: {
  onResetLayout: () => void;
}) => {
  const mode = useDiagramStore((s) => s.mode);
  const switchMode = useDiagramStore((s) => s.switchMode);
  // A sequence is laid out from its code: no layout to reset.
  const sequence = useDiagramStore((s) => s.diagramType === "sequence");
  // An ER diagram is laid out from its code in both modes, so positions
  // can be reset in both.
  const er = useDiagramStore((s) => s.diagramType === "er");

  return (
    <div className="flex items-center gap-2">
      <div className="flex bg-canvas p-0.5 rounded border border-line">
        {MODES.map(({ value, label, Icon, title }) => (
          <button
            key={value}
            title={title}
            onClick={() => value !== mode && switchMode(value)}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded ${value === mode ? "bg-card-hover text-fg" : "text-fg-subtle hover:text-fg-muted"}`}
          >
            <Icon size={10} /> {label}
          </button>
        ))}
      </div>
      {sequence && mode === "code" ? null : mode === "code" || er ? (
        <button
          onClick={onResetLayout}
          title="Descartar posições ajustadas à mão e refazer o layout automático"
          className="flex items-center gap-1.5 px-2 py-1 text-xs rounded text-fg-muted hover:text-fg hover:bg-raised"
        >
          <FaSyncAlt size={10} /> Reset layout
        </button>
      ) : null}
      {mode === "freeform" && <TypefaceSelect />}
    </div>
  );
};
