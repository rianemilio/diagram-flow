import type { DiagramType } from "../types/diagram";
import { emptyDoc, type DiagramDoc } from "../types/doc";
import { toDsl } from "./serializer";
import { parse } from "./parser";
import { parseSequence } from "./sequence/parser";
import { parseEr } from "./er/parser";
import { isCodeDrawn } from "../utils/diagramType";

// Statements only sequence diagrams have, at the start of a line.
const SEQUENCE =
  /^\s*((activate|deactivate|autonumber)\b|(loop|alt|opt|par|break)\s*(\[.*\])?\s*\{)/im;
// A column marked as a key: `id string pk`, `{ id uuid pk, user_id fk }`.
// Types alone say nothing: `Parse json` is as good a node name as any.
const ER = /(?:^|[\s{,])(?:pk|fk)\s*(?:[,}]|$)/im;
// `shape: text` is a note, which architecture diagrams have too.
const SHAPE = /\[[^\]]*\bshape\s*:(?!\s*text\b)/i;

// Code carries no type of its own, so it is told by what it uses.
export function guessType(code: string): DiagramType {
  if (SEQUENCE.test(code)) return "sequence";
  if (SHAPE.test(code)) return "flowchart";
  if (ER.test(code)) return "er";
  return "architecture";
}

// Parses code with the parser of the type it looks like.
export function parseAny(code: string) {
  const type = guessType(code);
  if (type === "sequence") return parseSequence(code);
  return type === "er" ? parseEr(code) : parse(code);
}

// The `title` the code gives itself, if any.
export const titleOf = (code: string) =>
  parseAny(code).diagram.title?.trim() || undefined;

// A diagram made from imported code, opened in code mode.
export const docFromCode = (code: string): DiagramDoc => ({
  ...emptyDoc(),
  diagramType: guessType(code),
  mode: "code",
  source: code,
});

// The code as the user would write it: the editor's text in code mode,
// or the code generated from the canvas in freeform.
export const codeOf = (doc: DiagramDoc) =>
  doc.mode === "code" || isCodeDrawn(doc.diagramType)
    ? doc.source
    : toDsl(doc.nodes, doc.edges, doc.style);

// "login flow.txt" -> "login flow"
export const nameFromFile = (fileName: string) =>
  fileName.replace(/\.[^.]+$/, "").trim() || fileName;
