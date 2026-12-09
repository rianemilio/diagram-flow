import type { ReactNode } from "react";
import { FaTrash } from "react-icons/fa";

type Props = { title: string; onDelete: () => void; children: ReactNode };

// The floating panel with the selected element's properties.
export const PanelFrame = ({ title, onDelete, children }: Props) => (
  <aside className="absolute top-4 right-4 z-10 w-64 flex flex-col gap-4 p-4 rounded-lg bg-panel/95 border border-line shadow-xl">
    <div className="flex items-center justify-between">
      <h2 className="text-xs font-bold uppercase tracking-widest text-fg-muted">
        {title}
      </h2>
      <button
        title="Excluir (Delete)"
        onClick={onDelete}
        className="p-1.5 rounded text-fg-subtle hover:text-red-400 hover:bg-red-500/10"
      >
        <FaTrash size={11} />
      </button>
    </div>
    {children}
  </aside>
);
