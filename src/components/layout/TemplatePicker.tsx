import { useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";
import { TEMPLATES, type Template } from "../../dsl/templates";
import { previewOf } from "../../dsl/preview/build";
import type { Preview } from "../../dsl/preview/geometry";
import { TYPE_LABELS } from "../../utils/diagramType";
import { TemplatePreview } from "./TemplatePreview";

// The drawing appears once the layout is done; until then, a pulse.
function useTemplatePreview(code: string) {
  const [preview, setPreview] = useState<Preview | null>(null);
  useEffect(() => {
    let live = true;
    previewOf(code)
      .then((drawn) => live && setPreview(drawn))
      .catch((error) => console.error("Template preview failed", error));
    return () => {
      live = false;
    };
  }, [code]);
  return preview;
}

function TemplateCard({
  template,
  onPick,
}: {
  template: Template;
  onPick: () => void;
}) {
  const preview = useTemplatePreview(template.code);
  return (
    <button
      onClick={onPick}
      className="group flex flex-col text-left rounded-lg bg-card border border-line overflow-hidden hover:border-blue-500 transition-colors"
    >
      <div className="h-40 p-3 bg-canvas border-b border-line">
        {preview ? (
          <TemplatePreview preview={preview} />
        ) : (
          <div className="w-full h-full rounded bg-card-hover animate-pulse" />
        )}
      </div>
      <div className="flex flex-col gap-1 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-fg">{template.name}</span>
          <span className="ml-auto shrink-0 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold bg-card-hover text-fg-subtle">
            {TYPE_LABELS[template.type]}
          </span>
        </div>
        <p className="text-xs text-fg-subtle">{template.description}</p>
      </div>
    </button>
  );
}

// "Novo a partir de template": every model drawn, to choose by looking.
export function TemplatePicker({
  onPick,
  onClose,
}: {
  onPick: (template: Template) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh] bg-black/40"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-label="Escolher um template"
        className="w-[720px] max-w-[92vw] max-h-[84vh] flex flex-col rounded-lg bg-panel border border-line shadow-2xl"
      >
        <header className="flex items-center px-5 pt-4 pb-3 border-b border-line">
          <h2 className="text-sm font-semibold text-fg">
            Novo a partir de template
          </h2>
          <button
            onClick={onClose}
            title="Fechar (Esc)"
            className="ml-auto p-1.5 rounded text-fg-subtle hover:text-fg hover:bg-raised"
          >
            <FaTimes size={12} />
          </button>
        </header>
        <div className="p-5 overflow-y-auto custom-scrollbar grid grid-cols-2 auto-rows-min gap-3">
          {TEMPLATES.map((template) => (
            <TemplateCard
              key={template.name}
              template={template}
              onPick={() => onPick(template)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
