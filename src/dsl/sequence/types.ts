import type { ArrowDirection, DiagramStyle } from "../../types/diagram";
import type { DslError, DslProps } from "../types";

// A column with its lifeline. `line` is where the code declares it; an
// actor only named in messages has none.
export type SeqActor = { name: string; props: DslProps; line?: number };

export type SeqMessage = {
  kind: "message";
  from: string;
  to: string;
  arrow: ArrowDirection;
  dashed: boolean;
  label?: string;
  props: DslProps;
  line: number;
};

export type SeqActivation = {
  kind: "activate" | "deactivate";
  actor: string;
  line: number;
};

export const BLOCK_TYPES = ["loop", "alt", "opt", "par", "break"] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

// alt splits into `else` sections and par into `and` sections.
export type SeqSection = {
  label?: string;
  color?: string;
  items: SeqItem[];
  line: number;
};

export type SeqBlock = {
  kind: "block";
  type: BlockType;
  sections: SeqSection[];
  line: number;
};

export type SeqItem = SeqMessage | SeqActivation | SeqBlock;

export type SeqDiagram = {
  title?: string;
  style: DiagramStyle;
  autoNumber: boolean;
  actors: SeqActor[];
  items: SeqItem[];
};

export type SeqParseResult = { diagram: SeqDiagram; errors: DslError[] };
