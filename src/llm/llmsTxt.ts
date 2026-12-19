import { iconSection, syntaxSection } from "./prompt";

const TYPES = [
  ["architecture", "Architecture syntax"],
  ["flowchart", "Flowchart syntax"],
  ["sequence", "Sequence syntax"],
  ["er", "Entity relationship syntax"],
] as const;

// /llms.txt: what an LLM with web access reads to draw a diagram and hand
// it over as a link that opens in the app at appUrl.
export function buildLlmsTxt(appUrl: string) {
  const example = `${appUrl}#code=${encodeURIComponent("title Shop\nUser > API: HTTPS")}`;
  return [
    "# Diagram Flow",
    "> A browser app that draws architecture diagrams, flowcharts, " +
      "sequence diagrams and entity relationship diagrams from code. The " +
      "syntax follows Eraser's diagram-as-code.",
    "## Giving the user a diagram",
    "Write the diagram code, then reply with a link to the app with the " +
      "code percent-encoded (as encodeURIComponent does: line breaks " +
      `become %0A) after #code=:\n\n${appUrl}#code=<code>\n\n` +
      `For example:\n\n${example}\n\n` +
      "The link opens the code as a new diagram, laid out automatically, " +
      "where the user can keep editing it. The app tells the type from " +
      "the code: sequence statements make a sequence diagram, a [shape: " +
      "...] property a flowchart, tables with pk/fk keys or typed columns " +
      "an entity relationship diagram, anything else an architecture " +
      "diagram. " +
      "Give the diagram a title.",
    ...TYPES.map(([type, heading]) => syntaxSection(type, heading)),
    iconSection(),
  ].join("\n\n");
}
