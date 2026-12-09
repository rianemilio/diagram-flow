import { useEffect, useMemo, useState } from "react";
import { FaTimes } from "react-icons/fa";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { freeName, useLibrary } from "../../hooks/useLibrary";
import { docFromCode, guessType } from "../../dsl/importCode";
import { parse } from "../../dsl/parser";
import { parseSequence } from "../../dsl/sequence/parser";
import { extractCode } from "../../llm/prompt";

const BUTTON = "px-3 py-1.5 rounded text-sm border border-line-strong";

const parsed = (code: string) =>
  guessType(code) === "sequence" ? parseSequence(code) : parse(code);

function Status({ code }: { code: string }) {
  const errors = useMemo(() => parsed(code).errors, [code]);
  if (!code) return null;
  if (!errors.length)
    return <p className="text-xs text-green-500">Código válido.</p>;
  const first = errors[0];
  return (
    <p className="text-xs text-red-400">
      {errors.length} erro(s) de sintaxe; o primeiro, na linha {first.line}:{" "}
      {first.message}
    </p>
  );
}

// Takes an LLM reply and opens its code, over the open diagram or as a
// new one: the user picks each time.
export function PasteReplyDialog({ onClose }: { onClose: () => void }) {
  const [reply, setReply] = useState("");
  const code = extractCode(reply);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const apply = (open: () => void) => () => {
    open();
    onClose();
  };
  const replace = () =>
    useDiagramStore.getState().replaceDoc(docFromCode(code));
  // The diagram's own title names it, like an imported file's name does.
  const createNew = () => {
    const { entries, create } = useLibrary.getState();
    const title = parsed(code).diagram.title?.trim();
    create(title && freeName(entries, title), docFromCode(code));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-black/40"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-label="Colar resposta da LLM"
        className="w-[560px] flex flex-col gap-3 p-5 rounded-lg bg-panel border border-line shadow-2xl"
      >
        <header className="flex items-center">
          <h2 className="text-sm font-semibold text-fg">
            Colar resposta da LLM
          </h2>
          <button
            onClick={onClose}
            title="Fechar (Esc)"
            className="ml-auto p-1.5 rounded text-fg-subtle hover:text-fg hover:bg-raised"
          >
            <FaTimes size={12} />
          </button>
        </header>
        <textarea
          autoFocus
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Cole aqui a resposta inteira; o bloco de código é extraído sozinho."
          className="h-64 p-3 rounded-md bg-canvas border border-line text-xs font-mono text-fg resize-none select-text"
        />
        <Status code={code} />
        <footer className="flex items-center justify-end gap-2">
          <button className={`${BUTTON} text-fg-muted`} onClick={onClose}>
            Cancelar
          </button>
          <button
            className={`${BUTTON} text-fg hover:bg-raised disabled:opacity-40`}
            disabled={!code}
            onClick={apply(replace)}
          >
            Substituir o atual
          </button>
          <button
            className={`${BUTTON} bg-blue-600 border-blue-600 text-white hover:bg-blue-500 disabled:opacity-40`}
            disabled={!code}
            onClick={apply(createNew)}
          >
            Criar diagrama novo
          </button>
        </footer>
      </div>
    </div>
  );
}
