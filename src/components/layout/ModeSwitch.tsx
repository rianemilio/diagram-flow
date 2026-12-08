import { FaCode, FaPen, FaSyncAlt } from "react-icons/fa";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { EditorMode } from "../../types/diagram";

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

  return (
    <div className="flex items-center gap-2">
      <div className="flex bg-[#121212] p-0.5 rounded border border-gray-800">
        {MODES.map(({ value, label, Icon, title }) => (
          <button
            key={value}
            title={title}
            onClick={() => value !== mode && switchMode(value)}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded ${value === mode ? "bg-[#2A2A2D] text-white" : "text-gray-500 hover:text-gray-300"}`}
          >
            <Icon size={10} /> {label}
          </button>
        ))}
      </div>
      {mode === "code" && (
        <button
          onClick={onResetLayout}
          title="Descartar posições ajustadas à mão e refazer o layout automático"
          className="flex items-center gap-1.5 px-2 py-1 text-xs rounded text-gray-400 hover:text-white hover:bg-[#333]"
        >
          <FaSyncAlt size={10} /> Reset layout
        </button>
      )}
    </div>
  );
};
