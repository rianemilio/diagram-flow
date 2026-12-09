import type { Node } from "@xyflow/react";
import type { ArrowDirection } from "./diagram";
import type { BlockType } from "../dsl/sequence/types";

// Sequence diagrams are drawn from their code every time, so these nodes
// carry what they need to draw and the code line they come from.
export type SeqActorData = {
  name: string;
  label: string;
  icon: string;
  color?: string;
  width: number;
};

// The dashed line below an actor, a node of its own so it never catches
// clicks meant for the messages crossing it.
export type SeqLifelineData = { height: number };

export type SeqMessageData = {
  line: number;
  // As drawn, with the autoNumber prefix; text is the label in the code.
  label?: string;
  text?: string;
  arrow: ArrowDirection;
  dashed: boolean;
  color?: string;
  width: number;
  // Drawn right to left: the message goes to an actor on its left.
  reversed: boolean;
  // A message an actor sends to itself loops out to the right.
  self: boolean;
};

export type SeqActivationData = { height: number; color?: string };

export type SeqBlockData = {
  type: BlockType;
  width: number;
  height: number;
  color?: string;
  // Each section's label and its top, relative to the block.
  sections: { label?: string; top: number }[];
};

export type SeqNode =
  | Node<SeqActorData, "seqActor">
  | Node<SeqLifelineData, "seqLifeline">
  | Node<SeqMessageData, "seqMessage">
  | Node<SeqActivationData, "seqActivation">
  | Node<SeqBlockData, "seqBlock">;
