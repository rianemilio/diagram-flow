import type { DiagramType } from "../types/diagram";
import { emptyDoc, type DiagramDoc } from "../types/doc";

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

// "login flow.txt" -> "login flow"
export const nameFromFile = (fileName: string) =>
  fileName.replace(/\.[^.]+$/, "").trim() || fileName;
