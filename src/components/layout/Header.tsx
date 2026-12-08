import { FaDownload, FaFile, FaRedo, FaUndo } from "react-icons/fa";
import { ModeSwitch } from "./ModeSwitch";
import { ThemeToggle } from "./ThemeToggle";

type Props = {
  onNew: () => void;
  onExport: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onResetLayout: () => void;
};

const iconButton =
  "p-2 rounded text-fg-muted hover:bg-raised disabled:opacity-30 disabled:hover:bg-transparent";

export const Header = ({
  onNew,
  onExport,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onResetLayout,
}: Props) => (
  <header className="h-14 border-b border-line bg-panel flex items-center justify-between px-6 z-10 shrink-0">
    <h1 className="text-blue-500 font-bold tracking-widest text-sm uppercase">
      Diagram Flow
    </h1>

    <ModeSwitch onResetLayout={onResetLayout} />

    <div className="flex items-center gap-3">
      <div className="flex gap-1">
        <button
          onClick={onNew}
          className={iconButton}
          title="Novo diagrama (Ctrl+Z desfaz)"
        >
          <FaFile size={12} />
        </button>
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className={iconButton}
          title="Desfazer (Ctrl+Z)"
        >
          <FaUndo size={12} />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className={iconButton}
          title="Refazer (Ctrl+Shift+Z)"
        >
          <FaRedo size={12} />
        </button>
        <ThemeToggle className={iconButton} />
      </div>
      <button
        onClick={onExport}
        className="flex items-center gap-2 bg-card text-fg px-4 py-1.5 rounded border border-line-strong text-sm hover:bg-raised"
      >
        <FaDownload /> Exportar
      </button>
    </div>
  </header>
);
