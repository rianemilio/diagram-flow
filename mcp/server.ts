import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  diagramLink,
  readDiagramLink,
  searchIcons,
  syntaxGuide,
  validateDiagram,
} from "./tools";

const APP_URL = process.env.DIAGRAM_APP_URL ?? "http://localhost:5173/";

const text = (value: unknown) => ({
  content: [
    {
      type: "text" as const,
      text: typeof value === "string" ? value : JSON.stringify(value, null, 2),
    },
  ],
});
const failure = (value: unknown) => ({ ...text(value), isError: true });

const server = new McpServer({ name: "diagram-flow", version: "0.1.0" });

server.registerTool(
  "diagram_syntax",
  {
    description:
      "How to write Diagram Flow code (Eraser-style diagram-as-code) for " +
      "one diagram type, with the most used icon slugs. Read it before " +
      "writing a diagram.",
    inputSchema: {
      diagramType: z.enum(["architecture", "flowchart", "sequence", "er"]),
    },
  },
  ({ diagramType }) => text(syntaxGuide(diagramType)),
);

server.registerTool(
  "search_icons",
  {
    description:
      "Searches the ~1,200 icons (AWS, Azure, GCP, tech logos, generic) " +
      "by name, category or slug, e.g. 'cloud run' or 'redis'. Returns " +
      "the slugs to write as [icon: <slug>].",
    inputSchema: {
      query: z.string(),
      limit: z.number().int().min(1).max(100).default(20),
    },
  },
  ({ query, limit }) => text(searchIcons(query, limit)),
);

server.registerTool(
  "validate_diagram",
  {
    description:
      "Checks diagram code: syntax errors (the diagram will not draw) and " +
      "unknown icon slugs (drawn as plain boxes), with line numbers.",
    inputSchema: { code: z.string() },
  },
  ({ code }) => text(validateDiagram(code)),
);

server.registerTool(
  "create_diagram_link",
  {
    description:
      "Validates diagram code and returns a link that opens it in the " +
      "Diagram Flow app as a new diagram, laid out automatically. Give " +
      "the link to the user. Fails with the errors when the code has " +
      "syntax errors.",
    inputSchema: { code: z.string(), name: z.string() },
  },
  async ({ code, name }) => {
    const check = validateDiagram(code);
    if (check.errors.length) return failure(check);
    const url = await diagramLink(code, name, APP_URL);
    return text({ url, unknownIcons: check.unknownIcons });
  },
);

server.registerTool(
  "read_diagram_link",
  {
    description:
      "Reads a Diagram Flow share link (the user copies it with Exportar > " +
      "Copiar link do diagrama) and returns the diagram's name, type and " +
      "code, to explain or edit it.",
    inputSchema: { url: z.string() },
  },
  async ({ url }) => {
    const diagram = await readDiagramLink(url);
    return diagram ? text(diagram) : failure("Not a valid diagram link.");
  },
);

await server.connect(new StdioServerTransport());
