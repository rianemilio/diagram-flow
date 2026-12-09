import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { DslError } from "../../dsl/types";
import { CodeEditor } from "./CodeEditor";

const HINTS = {
  architecture: "Nome [icon: aws-lambda] · Grupo { } · A > B: rótulo",
  flowchart: "Passo [shape: diamond] · Grupo { } · A > B: rótulo",
  sequence: "A > B: mensagem · activate A · loop [label: x] { }",
};

export const CodePanel = ({ errors }: { errors: DslError[] }) => {
  const source = useDiagramStore((s) => s.source);
  const setSource = useDiagramStore((s) => s.setSource);
  const diagramType = useDiagramStore((s) => s.diagramType);
  const [first] = errors;

  return (
    <section className="w-[380px] shrink-0 h-full flex flex-col border-r border-line bg-canvas">
      <div className="px-4 py-2 border-b border-line text-[10px] text-fg-subtle font-mono">
        {HINTS[diagramType]}
      </div>
      <div className="flex-1 min-h-0">
        <CodeEditor value={source} onChange={setSource} />
      </div>
      <footer
        className={`px-4 py-2 border-t border-line text-xs truncate ${first ? "text-red-400" : "text-fg-subtle"}`}
        title={errors.map((e) => `Linha ${e.line}: ${e.message}`).join("\n")}
      >
        {first
          ? `Linha ${first.line}: ${first.message}${errors.length > 1 ? ` (+${errors.length - 1})` : ""}`
          : "Sem erros"}
      </footer>
    </section>
  );
};
