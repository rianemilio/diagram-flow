import { useRef } from "react";
import type { EditorView } from "@codemirror/view";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { DslError } from "../../dsl/types";
import { CodeEditor } from "./CodeEditor";
import { goToLine } from "./goToLine";

const HINTS = {
  architecture: "Nome [icon: aws-lambda] · Grupo { } · A > B: rótulo",
  flowchart: "Passo [shape: diamond] · Grupo { } · A > B: rótulo",
  er: "tabela { id string pk } · a.col > b.id: rótulo",
  sequence: "A > B: mensagem · activate A · loop [label: x] { }",
};

export const CodePanel = ({ errors }: { errors: DslError[] }) => {
  const source = useDiagramStore((s) => s.source);
  const setSource = useDiagramStore((s) => s.setSource);
  const diagramType = useDiagramStore((s) => s.diagramType);
  const [first] = errors;
  const view = useRef<EditorView | null>(null);

  return (
    <section className="w-[380px] shrink-0 h-full flex flex-col border-r border-line bg-canvas">
      <div className="px-4 py-2 border-b border-line text-[10px] text-fg-subtle font-mono">
        {HINTS[diagramType]}
      </div>
      <div className="flex-1 min-h-0">
        <CodeEditor value={source} onChange={setSource} viewRef={view} />
      </div>
      <footer className="px-4 py-2 border-t border-line text-xs">
        {first ? (
          <button
            type="button"
            className="block w-full text-left truncate text-red-400 hover:underline"
            title={errors
              .map((e) => `Linha ${e.line}: ${e.message}`)
              .join("\n")}
            onClick={() => view.current && goToLine(view.current, first.line)}
          >
            {`Linha ${first.line}: ${first.message}${errors.length > 1 ? ` (+${errors.length - 1})` : ""}`}
          </button>
        ) : (
          <span className="text-fg-subtle">Sem erros</span>
        )}
      </footer>
    </section>
  );
};
