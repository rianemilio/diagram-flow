import type { DiagramType, EditorMode } from "../types/diagram";
import { emptyDoc, type DiagramDoc } from "../types/doc";
import { docFromCode, titleOf } from "../dsl/importCode";

// A diagram travels in the URL fragment, which browsers never send to the
// server: #d=<deflated JSON in base64url>. An LLM cannot deflate, so it
// writes #code=<the code, percent-encoded> instead (see /llms.txt).
const PREFIX = "#d=";
const CODE_PREFIX = "#code=";

export type SharedDiagram = { name: string; doc: DiagramDoc };

const TYPES = new Set<DiagramType>([
  "architecture",
  "flowchart",
  "sequence",
  "er",
]);
const MODES = new Set<EditorMode>(["freeform", "code"]);

async function pipe(bytes: Uint8Array, stream: GenericTransformStream) {
  const piped = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(piped).arrayBuffer());
}

// Byte by byte: spreading a large array into fromCharCode overflows the
// call stack.
const toBase64Url = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const fromBase64Url = (text: string) =>
  Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) =>
    c.charCodeAt(0),
  );

// Selection and measured sizes belong to one screen, not to the diagram;
// JSON leaves the undefined fields out.
const shareable = (doc: DiagramDoc): DiagramDoc => ({
  ...doc,
  nodes: doc.nodes.map((n) => ({
    ...n,
    selected: undefined,
    dragging: undefined,
    measured: undefined,
  })),
  edges: doc.edges.map((e) => ({ ...e, selected: undefined })),
});

export async function encodeShared(shared: SharedDiagram) {
  const json = JSON.stringify({ ...shared, doc: shareable(shared.doc) });
  const packed = await pipe(
    new TextEncoder().encode(json),
    new CompressionStream("deflate-raw"),
  );
  return PREFIX + toBase64Url(packed);
}

// Anyone can craft a link, so only a well-formed diagram gets through.
function validate(value: unknown): SharedDiagram | null {
  if (typeof value !== "object" || value === null) return null;
  const { name, doc } = value as Partial<SharedDiagram>;
  if (typeof name !== "string" || typeof doc !== "object" || !doc) return null;
  const ok =
    Array.isArray(doc.nodes) &&
    Array.isArray(doc.edges) &&
    typeof doc.source === "string" &&
    TYPES.has(doc.diagramType) &&
    MODES.has(doc.mode);
  if (!ok) return null;
  return { name, doc: { ...emptyDoc(), ...doc } };
}

// A diagram written as code opens in code mode, named after its title.
function decodeCode(encoded: string): SharedDiagram | null {
  try {
    const code = decodeURIComponent(encoded).trim();
    return code ? { name: titleOf(code) ?? "", doc: docFromCode(code) } : null;
  } catch {
    // A "%" not followed by two hex digits.
    return null;
  }
}

export async function decodeShared(hash: string) {
  if (hash.startsWith(CODE_PREFIX))
    return decodeCode(hash.slice(CODE_PREFIX.length));
  if (!hash.startsWith(PREFIX)) return null;
  try {
    const bytes = await pipe(
      fromBase64Url(hash.slice(PREFIX.length)),
      new DecompressionStream("deflate-raw"),
    );
    return validate(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    // A truncated or edited link: there is nothing to open.
    return null;
  }
}

export const isShareHash = (hash: string) =>
  hash.startsWith(PREFIX) || hash.startsWith(CODE_PREFIX);
