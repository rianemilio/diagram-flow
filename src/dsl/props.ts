import type { DslProps } from "./types";
import { splitTopLevel } from "./scan";

export const unquote = (text: string) => {
  const t = text.trim();
  return t.length >= 2 && t.startsWith('"') && t.endsWith('"')
    ? t.slice(1, -1)
    : t;
};

// "icon: aws-ec2, label: "web, 01"" -> { icon: "aws-ec2", label: "web, 01" }
export function parseProps(text: string): DslProps {
  const props: DslProps = {};
  for (const pair of splitTopLevel(text, ",")) {
    const colon = pair.indexOf(":");
    if (colon === -1) continue;
    const key = pair.slice(0, colon).trim();
    if (key) props[key] = unquote(pair.slice(colon + 1));
  }
  return props;
}

// Splits a trailing "[...]" off: `API [icon: aws-ec2]` -> API + props.
export function splitTrailingProps(text: string) {
  const t = text.trim();
  if (!t.endsWith("]")) return { head: t, props: {} };
  // The opening bracket is the last "[" not inside quotes.
  let open = -1;
  let inQuote = false;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '"') inQuote = !inQuote;
    else if (!inQuote && t[i] === "[") open = i;
  }
  if (open === -1) return { head: t, props: {} };
  return {
    head: t.slice(0, open).trim(),
    props: parseProps(t.slice(open + 1, -1)),
  };
}

export function parseNameAndProps(text: string) {
  const { head, props } = splitTrailingProps(text);
  return { name: unquote(head), props };
}
