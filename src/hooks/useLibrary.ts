import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useDiagramStore } from "./useDiagramStore";
import { docOf, emptyDoc, type DiagramDoc } from "../types/doc";

export type LibraryEntry = { id: string; name: string };

type LibraryState = {
  entries: LibraryEntry[];
  // The diagram in the editor; its content lives in useDiagramStore.
  activeId: string;
  // Every other diagram's content, by id.
  docs: Record<string, DiagramDoc>;
  create: (name?: string, doc?: DiagramDoc) => void;
  open: (id: string) => void;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
};

const editorDoc = () => docOf(useDiagramStore.getState());

// "Diagrama 3" after "Diagrama 1" and "Diagrama 2".
export function nextName(entries: LibraryEntry[], base = "Diagrama") {
  const taken = new Set(entries.map((e) => e.name));
  let n = 1;
  while (taken.has(`${base} ${n}`)) n++;
  return `${base} ${n}`;
}

// "Loja" if free, else "Loja (cópia)", then "Loja (cópia 2)" and on.
export function freeName(entries: LibraryEntry[], name: string) {
  const taken = new Set(entries.map((e) => e.name));
  if (!taken.has(name)) return name;
  let candidate = `${name} (cópia)`;
  for (let n = 2; taken.has(candidate); n++) candidate = `${name} (cópia ${n})`;
  return candidate;
}

// The saved diagrams. The first entry stands for whatever the editor held
// before the library existed, so nothing is lost on upgrade.
export const useLibrary = create<LibraryState>()(
  persist(
    (set, get) => ({
      entries: [{ id: "first", name: "Diagrama 1" }],
      activeId: "first",
      docs: {},

      create: (name, doc = emptyDoc()) => {
        const { entries, activeId, docs } = get();
        const id = crypto.randomUUID();
        set({
          entries: [...entries, { id, name: name ?? nextName(entries) }],
          activeId: id,
          docs: { ...docs, [activeId]: editorDoc() },
        });
        useDiagramStore.getState().loadDoc(doc);
      },

      open: (id) => {
        const { activeId, docs } = get();
        if (id === activeId || !docs[id]) return;
        set({
          activeId: id,
          docs: { ...omit(docs, id), [activeId]: editorDoc() },
        });
        useDiagramStore.getState().loadDoc(docs[id]);
      },

      rename: (id, name) =>
        set({
          entries: get().entries.map((e) => (e.id === id ? { ...e, name } : e)),
        }),

      remove: (id) => {
        const { entries, activeId, docs } = get();
        const left = entries.filter((e) => e.id !== id);
        if (id !== activeId)
          return set({ entries: left, docs: omit(docs, id) });
        // The open diagram went away: show another, or a fresh one.
        const next = left[0] ?? { id: crypto.randomUUID(), name: nextName([]) };
        set({
          entries: left.length ? left : [next],
          activeId: next.id,
          docs: omit(docs, next.id),
        });
        useDiagramStore.getState().loadDoc(docs[next.id] ?? emptyDoc());
      },
    }),
    { name: "diagram-flow:library", version: 1 },
  ),
);

const omit = (docs: Record<string, DiagramDoc>, id: string) =>
  Object.fromEntries(Object.entries(docs).filter(([key]) => key !== id));
