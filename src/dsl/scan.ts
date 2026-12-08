// Character scanning that ignores anything inside "quotes" or [brackets],
// where names, labels and property values may contain reserved characters.

type Visitor = (i: number) => boolean | void;

function scanTopLevel(text: string, visit: Visitor) {
  let inQuote = false;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') inQuote = !inQuote;
    else if (inQuote) continue;
    else if (c === "[") depth++;
    else if (c === "]") depth = Math.max(0, depth - 1);
    else if (depth === 0 && visit(i)) return;
  }
}

export function indexOfTopLevel(text: string, char: string) {
  let found = -1;
  scanTopLevel(text, (i) => {
    if (text[i] !== char) return false;
    found = i;
    return true;
  });
  return found;
}

export function splitTopLevel(text: string, char: string) {
  const parts: string[] = [];
  let start = 0;
  scanTopLevel(text, (i) => {
    if (text[i] !== char) return;
    parts.push(text.slice(start, i));
    start = i + 1;
  });
  parts.push(text.slice(start));
  return parts;
}

export function stripComment(line: string) {
  let inQuote = false;
  for (let i = 0; i < line.length - 1; i++) {
    if (line[i] === '"') inQuote = !inQuote;
    if (!inQuote && line[i] === "/" && line[i + 1] === "/")
      return line.slice(0, i);
  }
  return line;
}

// Longest first, so "<-->" is not read as "<" followed by "-->".
const OPERATORS = ["<-->", "<--", "-->", "<>", "--", ">", "<", "-"];
// "-" and "--" need surrounding spaces: names like web-01 are common.
const NEEDS_SPACES = new Set(["--", "-"]);

export type OperatorSplit = { segments: string[]; operators: string[] };

export function splitOperators(text: string): OperatorSplit {
  const segments: string[] = [];
  const operators: string[] = [];
  let start = 0;
  let skipUntil = 0;
  scanTopLevel(text, (i) => {
    if (i < skipUntil) return;
    const op = OPERATORS.find((o) => text.startsWith(o, i));
    if (!op) return;
    const end = i + op.length;
    const spaced = /\s/.test(text[i - 1] ?? "") && /\s/.test(text[end] ?? "");
    if (NEEDS_SPACES.has(op) && !spaced) return;
    segments.push(text.slice(start, i));
    operators.push(op);
    start = end;
    skipUntil = end;
  });
  segments.push(text.slice(start));
  return { segments, operators };
}
