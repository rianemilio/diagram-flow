import { SYNTAX } from "../components/help/helpContent";
import type { DiagramType } from "../types/diagram";
import { POPULAR_ICONS } from "./popularIcons";

const fence = (code: string) => "```\n" + code + "\n```";

export function syntaxSection(diagramType: DiagramType, heading = "Syntax") {
  const topics = SYNTAX[diagramType].map(
    (topic) => `### ${topic.title}\n${fence(topic.code)}`,
  );
  return [`## ${heading}`, "Comments start with //.", ...topics].join("\n\n");
}

// Flowcharts are drawn with shapes and ER diagrams with tables: icons
// would only add noise.
export const usesIcons = (diagramType: DiagramType) =>
  diagramType !== "flowchart" && diagramType !== "er";

export function iconSection() {
  const groups = Object.entries(POPULAR_ICONS).map(
    ([provider, slugs]) => `- ${provider}: ${slugs.join(", ")}`,
  );
  return [
    "## Icons",
    "Write them as [icon: <slug>]. The most used ones:",
    groups.join("\n"),
    "Other cloud services follow the same pattern, the service name in " +
      "kebab case after the provider: aws-<service>, gcp-<service>, " +
      "azure-<service>. An unknown slug draws a box with no icon.",
  ].join("\n\n");
}

function currentSection(code: string) {
  return code.trim()
    ? `## Current diagram\n\n${fence(code.trim())}`
    : "## Current diagram\n\nThe diagram is empty: create it from scratch.";
}

// A self-contained prompt to paste into any LLM chat: it teaches the
// syntax, carries the open diagram and asks for code the app can import.
export function buildPrompt(code: string, diagramType: DiagramType) {
  const sections = [
    "You write diagrams as code for Diagram Flow, an app whose syntax " +
      `follows Eraser's diagram-as-code. This is a ${diagramType} diagram.`,
    "Reply with the complete diagram code, not a diff, in a single code " +
      "block. Use only the syntax described below and keep what the " +
      "request does not ask to change.",
    syntaxSection(diagramType),
    ...(usesIcons(diagramType) ? [iconSection()] : []),
    currentSection(code),
    "## Request\n\n",
  ];
  return sections.join("\n\n");
}

const CODE_BLOCK = /```[^\n]*\n([\s\S]*?)```/;

// The diagram code in an LLM reply: its code block, or the whole reply
// when there is none.
export function extractCode(reply: string) {
  const block = reply.match(CODE_BLOCK);
  return (block ? block[1] : reply).trim();
}
