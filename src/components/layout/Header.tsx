import { FaFile, FaQuestion, FaRedo, FaUndo } from "react-icons/fa";
import { ModeSwitch } from "./ModeSwitch";
import { ThemeToggle } from "./ThemeToggle";
import { ExportMenu } from "./ExportMenu";
import { AiMenu } from "./AiMenu";
import { DiagramTypeSelect } from "./DiagramTypeSelect";
import { DiagramMenu } from "./DiagramMenu";

type Props = {
  onNew: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onResetLayout: () => void;
  onHelp: () => void;
};

const iconButton =
  "p-2 rounded text-fg-muted hover:bg-raised disabled:opacity-30 disabled:hover:bg-transparent";

export const Header = ({
  onNew,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onResetLayout,
  onHelp,
}: Props) => (
  <header className="h-14 border-b border-line bg-panel flex items-center justify-between px-6 z-30 shrink-0">
    <div className="flex items-center gap-4">
      <h1 className="text-blue-500 font-bold tracking-widest text-sm uppercase">
        Diagram Flow
      </h1>
      <DiagramMenu />
      <DiagramTypeSelect />
    </div>

    <ModeSwitch onResetLayout={onResetLayout} />

    <div className="flex items-center gap-3">
      <div className="flex gap-1">
        <button onClick={onNew} className={iconButton} title="Novo diagrama">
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
        <button onClick={onHelp} className={iconButton} title="Ajuda (?)">
          <FaQuestion size={12} />
        </button>
      </div>
      <AiMenu />
      <ExportMenu />
    </div>
  </header>
);
