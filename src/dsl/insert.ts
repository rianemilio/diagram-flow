import { parse } from "./parser";
import { quoteName } from "./serializer";

// Appends a node declaration, numbering the name if it is already taken.
// props is the text inside the brackets, e.g. "icon: aws-lambda".
export function appendNode(source: string, baseName: string, props: string) {
  const taken = new Set(parse(source).diagram.nodes.map((n) => n.name));
  let name = baseName;
  for (let n = 2; taken.has(name); n++) name = `${baseName} ${n}`;
  const line = `${quoteName(name)} [${props}]`;
  const body = source.trimEnd();
  return body ? `${body}\n${line}\n` : `${line}\n`;
}
