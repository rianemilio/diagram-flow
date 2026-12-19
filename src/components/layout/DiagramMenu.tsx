import { useCallback, useRef, useState } from "react";
import {
  FaChevronDown,
  FaPen,
  FaPlus,
  FaRegClone,
  FaRegFileAlt,
  FaTrash,
  FaUpload,
} from "react-icons/fa";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useLibrary, type LibraryEntry } from "../../hooks/useLibrary";
import { FIELD } from "../ui/fieldStyle";
import { InlineLabel } from "../nodes/InlineLabel";
import { docFromCode, nameFromFile } from "../../dsl/importCode";
import { TEMPLATES } from "../../dsl/templates";

const ITEM =
  "w-full flex items-center gap-2 px-3 py-1.5 text-left text-sm text-fg hover:bg-card-hover";
const ROW_BUTTON =
  "p-1 rounded text-fg-subtle opacity-0 group-hover:opacity-100 hover:text-fg";

function DiagramRow({
  entry,
  active,
  onOpen,
}: {
  entry: LibraryEntry;
  active: boolean;
  onOpen: () => void;
}) {
  const { rename, remove } = useLibrary();
  const [editing, setEditing] = useState(false);
  const confirmRemove = () => {
    if (window.confirm(`Excluir "${entry.name}"? Não dá para desfazer.`))
      remove(entry.id);
  };

  return (
    <div
      className={`group flex items-center gap-1 pl-3 pr-1 py-1 text-sm hover:bg-card-hover ${active ? "text-blue-500 font-medium" : "text-fg"}`}
    >
      {editing ? (
        <InlineLabel
          value={entry.name}
          onCommit={(name) => rename(entry.id, name)}
          startEditing
          onClose={() => setEditing(false)}
          inputClassName="text-sm text-fg"
        />
      ) : (
        <button onClick={onOpen} className="flex-1 text-left truncate">
          {entry.name}
        </button>
      )}
      <button
        title="Renomear"
        onClick={() => setEditing(true)}
        className={ROW_BUTTON}
      >
        <FaPen size={10} />
      </button>
      <button
        title="Excluir"
        onClick={confirmRemove}
        className={`${ROW_BUTTON} hover:!text-red-400`}
      >
        <FaTrash size={10} />
      </button>
    </div>
  );
}

// Opens a code file (like the one "Baixar código" saves) as a new diagram.
async function importFile(file: File) {
  const code = await file.text();
  useLibrary.getState().create(nameFromFile(file.name), docFromCode(code));
}

// The open diagram's name, and a list to switch, rename, add or delete.
export function DiagramMenu() {
  const { entries, activeId, create, open } = useLibrary();
  const [isOpen, setOpen] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    setShowTemplates(false);
  }, []);
  useClickOutside(ref, isOpen, close);
  const active = entries.find((e) => e.id === activeId);
  const run = (action: () => void) => () => {
    close();
    action();
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!isOpen)}
        title="Meus diagramas"
        className={`w-44 flex items-center gap-2 py-1.5 px-2 ${FIELD}`}
      >
        <FaRegFileAlt size={11} className="shrink-0 text-fg-muted" />
        <span className="flex-1 text-left truncate">{active?.name}</span>
        <FaChevronDown size={8} className="shrink-0" />
      </button>
      {isOpen && (
        <div className="absolute left-0 mt-1 w-64 z-50 bg-panel border border-line-strong rounded shadow-xl py-1">
          <div className="max-h-72 overflow-y-auto custom-scrollbar">
            {entries.map((entry) => (
              <DiagramRow
                key={entry.id}
                entry={entry}
                active={entry.id === activeId}
                onOpen={run(() => open(entry.id))}
              />
            ))}
          </div>
          <hr className="my-1 border-line" />
          <button className={ITEM} onClick={run(() => create())}>
            <FaPlus size={11} /> Novo diagrama
          </button>
          <button
            className={ITEM}
            onClick={() => setShowTemplates(!showTemplates)}
          >
            <FaRegClone size={11} /> Novo a partir de template
          </button>
          {showTemplates &&
            TEMPLATES.map(({ name, code }) => (
              <button
                key={name}
                className={`${ITEM} pl-8`}
                onClick={run(() => create(name, docFromCode(code)))}
              >
                {name}
              </button>
            ))}
          <label className={`${ITEM} cursor-pointer`}>
            <FaUpload size={11} /> Importar código…
            <input
              type="file"
              accept=".txt,.eraser,.md,text/plain"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) run(() => importFile(file))();
              }}
            />
          </label>
        </div>
      )}
    </div>
  );
}
