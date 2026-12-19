import { useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { SHORTCUTS, SYNTAX } from "./helpContent";

const TABS = { syntax: "Sintaxe", shortcuts: "Atalhos" } as const;
type Tab = keyof typeof TABS;

const TYPE_NAMES = {
  architecture: "arquitetura",
  flowchart: "fluxograma",
  sequence: "sequência",
  er: "entidade-relacionamento",
};

function Syntax() {
  const diagramType = useDiagramStore((s) => s.diagramType);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-fg-subtle">
        Código de {TYPE_NAMES[diagramType]}, no modo Código. Comentários começam
        com //.
      </p>
      {SYNTAX[diagramType].map((topic) => (
        <section key={topic.title} className="flex flex-col gap-1.5">
          <h3 className="text-xs font-semibold text-fg">{topic.title}</h3>
          <pre className="px-3 py-2 rounded-md bg-canvas border border-line text-xs font-mono text-fg-muted whitespace-pre-wrap select-text">
            {topic.code}
          </pre>
        </section>
      ))}
    </div>
  );
}

const Shortcuts = () => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
    {SHORTCUTS.map(({ keys, action }) => (
      <div key={keys} className="contents">
        <dt>
          <kbd className="px-1.5 py-0.5 rounded border border-line-strong bg-canvas text-xs font-mono text-fg">
            {keys}
          </kbd>
        </dt>
        <dd className="text-fg-muted">{action}</dd>
      </div>
    ))}
  </dl>
);

// The syntax of the open diagram's type and the keyboard shortcuts.
export function HelpDialog({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("syntax");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-black/40"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-label="Ajuda"
        className="w-[560px] max-h-[80vh] flex flex-col rounded-lg bg-panel border border-line shadow-2xl"
      >
        <header className="flex items-center gap-2 px-5 pt-4 pb-3 border-b border-line">
          {(Object.keys(TABS) as Tab[]).map((id) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-3 py-1 rounded text-sm ${tab === id ? "bg-card-hover text-fg font-medium" : "text-fg-subtle hover:text-fg-muted"}`}
            >
              {TABS[id]}
            </button>
          ))}
          <button
            onClick={onClose}
            title="Fechar (Esc)"
            className="ml-auto p-1.5 rounded text-fg-subtle hover:text-fg hover:bg-raised"
          >
            <FaTimes size={12} />
          </button>
        </header>
        <div className="p-5 overflow-y-auto custom-scrollbar">
          {tab === "syntax" ? <Syntax /> : <Shortcuts />}
        </div>
      </div>
    </div>
  );
}
