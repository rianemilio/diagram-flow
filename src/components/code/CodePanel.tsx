import { useDiagramStore } from "../../hooks/useDiagramStore";
import type { DslError } from "../../dsl/types";
import { CodeEditor } from "./CodeEditor";

export const CodePanel = ({ errors }: { errors: DslError[] }) => {
  const source = useDiagramStore((s) => s.source);
  const setSource = useDiagramStore((s) => s.setSource);
  const [first] = errors;

  return (
    <section className="w-[380px] shrink-0 h-full flex flex-col border-r border-gray-800 bg-[#121212]">
      <div className="px-4 py-2 border-b border-gray-800 text-[10px] text-gray-500 font-mono">
        Nome [icon: aws-lambda] · Grupo {"{ }"} · A &gt; B: rótulo
      </div>
      <div className="flex-1 min-h-0">
        <CodeEditor value={source} onChange={setSource} />
      </div>
      <footer
        className={`px-4 py-2 border-t border-gray-800 text-xs truncate ${first ? "text-red-400" : "text-gray-500"}`}
        title={errors.map((e) => `Linha ${e.line}: ${e.message}`).join("\n")}
      >
        {first
          ? `Linha ${first.line}: ${first.message}${errors.length > 1 ? ` (+${errors.length - 1})` : ""}`
          : "Sem erros"}
      </footer>
    </section>
  );
};
