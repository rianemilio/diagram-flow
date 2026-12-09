import type { DiagramType } from "../types/diagram";
import { emptyDoc, type DiagramDoc } from "../types/doc";
import { toDsl } from "./serializer";

// Statements only sequence diagrams have, at the start of a line.
const SEQUENCE =
  /^\s*((activate|deactivate|autonumber)\b|(loop|alt|opt|par|break)\s*(\[.*\])?\s*\{)/im;
const SHAPE = /\[[^\]]*\bshape\s*:/i;

// Code carries no type of its own, so it is told by what it uses.
export function guessType(code: string): DiagramType {
  if (SEQUENCE.test(code)) return "sequence";
  if (SHAPE.test(code)) return "flowchart";
  return "architecture";
}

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
  doc.mode === "code" || doc.diagramType === "sequence"
    ? doc.source
    : toDsl(doc.nodes, doc.edges, doc.style);

// "login flow.txt" -> "login flow"
export const nameFromFile = (fileName: string) =>
  fileName.replace(/\.[^.]+$/, "").trim() || fileName;
