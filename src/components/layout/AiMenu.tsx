import { useCallback, useRef, useState } from "react";
import { FaCheck, FaChevronDown, FaMagic } from "react-icons/fa";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { currentCode } from "../../hooks/currentCode";
import { buildPrompt } from "../../llm/prompt";
import { PasteReplyDialog } from "../llm/PasteReplyDialog";

const ITEM = "w-full px-3 py-1.5 text-left text-sm text-fg hover:bg-card-hover";

const copyPrompt = () =>
  navigator.clipboard.writeText(
    buildPrompt(currentCode(), useDiagramStore.getState().diagramType),
  );

// Round trip through any LLM chat: copy a prompt with the syntax and the
// open diagram, then paste the reply back.
export function AiMenu() {
  const [open, setOpen] = useState(false);
  const [pasting, setPasting] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const closeDialog = useCallback(() => setPasting(false), []);
  useClickOutside(menuRef, open, close);

  const copy = () => {
    setOpen(false);
    void copyPrompt().then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-card text-fg px-4 py-1.5 rounded border border-line-strong text-sm hover:bg-raised"
      >
        {copied ? (
          <>
            <FaCheck className="text-green-500" /> Copiado
          </>
        ) : (
          <>
            <FaMagic /> IA <FaChevronDown size={9} />
          </>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-56 z-50 bg-panel border border-line-strong rounded shadow-xl py-1">
          <button className={ITEM} onClick={copy}>
            Copiar prompt para LLM
          </button>
          <button
            className={ITEM}
            onClick={() => {
              setOpen(false);
              setPasting(true);
            }}
          >
            Colar resposta da LLM…
          </button>
        </div>
      )}
      {pasting && <PasteReplyDialog onClose={closeDialog} />}
    </div>
  );
}
