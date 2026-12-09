import type { DiagramStyle } from "../../types/diagram";
import type { DslError, DslProps } from "../types";
import { DEFAULT_STYLE } from "../style";
import type { SeqActor, SeqBlock, SeqItem, SeqSection } from "./types";

// What parsing has read so far, shared by the statement readers.
export type SeqState = {
  actors: Map<string, SeqActor>;
  items: SeqItem[];
  errors: DslError[];
  // Block sections opened and not yet closed, innermost last.
  open: { block: SeqBlock; section: SeqSection }[];
  style: DiagramStyle;
  title?: string;
  autoNumber: boolean;
  // The line being read, for error messages.
  line: number;
};

export const createState = (): SeqState => ({
  actors: new Map(),
  items: [],
  errors: [],
  open: [],
  style: { ...DEFAULT_STYLE },
  autoNumber: false,
  line: 0,
});

export const fail = (state: SeqState, message: string) => {
  state.errors.push({ line: state.line, message });
};

// Adds to the innermost open section, or to the diagram itself.
export const add = (state: SeqState, item: SeqItem) => {
  (state.open.at(-1)?.section.items ?? state.items).push(item);
};

// Registers an actor; `declared` when its own line names it, which may
// happen only once.
export function actor(
  state: SeqState,
  name: string,
  props: DslProps,
  declared = false,
) {
  const existing = state.actors.get(name);
  if (declared && existing?.line !== undefined)
    return fail(state, `"${name}" is already defined`);
  state.actors.set(name, {
    name,
    props: { ...existing?.props, ...props },
    line: declared ? state.line : existing?.line,
  });
}
