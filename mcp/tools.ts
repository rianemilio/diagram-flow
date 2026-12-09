import { codeOf, docFromCode, guessType } from "../src/dsl/importCode";
import { parse } from "../src/dsl/parser";
import { parseSequence } from "../src/dsl/sequence/parser";
import { unknownIcons } from "../src/components/code/iconCheck";
import {
  ALL_CATEGORIES,
  filterIcons,
} from "../src/components/sidebar/paletteFilter";
import { getIconList } from "../src/utils/iconRegistry";
import { GENERIC_ICONS } from "../src/utils/genericIcons";
import { iconSection, syntaxSection } from "../src/llm/prompt";
import { decodeShared, encodeShared } from "../src/utils/shareLink";
import type { DiagramType } from "../src/types/diagram";

const ALL_ICONS = [...GENERIC_ICONS, ...getIconList()];

// The syntax of one diagram type, and for icon-drawn types the most used
// icons; search_icons finds the rest.
export function syntaxGuide(diagramType: DiagramType) {
  const sections = [syntaxSection(diagramType)];
  if (diagramType !== "flowchart")
    sections.push(iconSection(), "Use search_icons to find any other icon.");
  return sections.join("\n\n");
}

export function searchIcons(query: string, limit: number) {
  return filterIcons(ALL_ICONS, query.trim(), ALL_CATEGORIES)
    .slice(0, limit)
    .map((icon) => ({
      slug: icon.slug,
      label: icon.label,
      provider: "provider" in icon ? icon.provider : "Generic",
    }));
}

// What the app would complain about: syntax errors stop the diagram,
// unknown icons only draw as plain boxes.
export function validateDiagram(code: string) {
  const diagramType = guessType(code);
  const { errors } =
    diagramType === "sequence" ? parseSequence(code) : parse(code);
  return { diagramType, errors, unknownIcons: unknownIcons(code) };
}

// A link that opens the code as a new diagram in the app.
export async function diagramLink(code: string, name: string, appUrl: string) {
  const hash = await encodeShared({ name, doc: docFromCode(code) });
  return new URL(hash, appUrl).toString();
}

// The diagram a share link carries, as code to read or edit.
export async function readDiagramLink(url: string) {
  const hashAt = url.indexOf("#");
  const shared = hashAt < 0 ? null : await decodeShared(url.slice(hashAt));
  if (!shared) return null;
  const { name, doc } = shared;
  return { name, diagramType: doc.diagramType, code: codeOf(doc) };
}
