# Diagram Flow

**English** | [Português](README.pt-BR.md)

A browser app for drawing architecture diagrams, flowcharts, sequence
diagrams and entity relationship (ER) diagrams, either on a canvas or as code. The code syntax follows
[Eraser](https://www.eraser.io/)'s diagram-as-code.

Live at <https://rianemilio.github.io/diagram-flow/>. Diagrams are saved in
the browser; nothing is sent to a server.

![Diagram Flow in code mode, with an AWS architecture diagram](.github/screenshot.png)

## Features

- **Four diagram types**, chosen per diagram:
  - **Architecture**: cloud services with AWS, Azure, GCP and technology
    icons, nested groups and labeled connections.
  - **Flowchart**: steps drawn as shapes (diamond, cylinder, document…).
  - **Sequence**: actors, messages, activations and `loop` / `alt` / `opt` /
    `par` / `break` blocks.
  - **ER**: tables with typed columns, `pk` / `fk` keys (which also tell
    the app that a code is ER) and one-to-many, many-to-many…
    relationships drawn with crow's feet.
- **Two modes**:
  - **Freeform**: draw on the canvas, with a palette, properties panel,
    undo/redo, copy/paste and grid snapping.
  - **Code**: write the diagram; it is laid out automatically (ELK for
    architecture, flowcharts and ER, rows and columns for sequences). Nodes
    can still be moved by hand, and "Reset layout" undoes that.
  - Sequence and ER diagrams can also be edited on the canvas; each edit
    rewrites their code.
- **Styles**: light and dark themes, plus Eraser's `colorMode`, `styleMode`
  and `typeface`, including a hand-drawn look (`typeface rough`).
- **Several diagrams**, kept in the browser, with import of code files and
  ready-made **templates** to start from. Notes go on the canvas as
  `[shape: text]`.
- **Installable and offline**: after one visit the app can be installed and
  opens without a network.
- **Export** to PNG or SVG (all or the selection), copy as PNG, download the
  code, or copy a **share link** that carries the whole diagram in the URL
  fragment.
- **Works with any LLM**: copy a prompt for a chat, or let Claude Code
  write diagrams through an MCP server (see below).
- Press <kbd>?</kbd> in the app for the syntax and the shortcuts.

## Code syntax at a glance

```
// Architecture
direction right
User [icon: user]
AWS [color: orange] {
  API [icon: aws-api-gateway]
  Fn [icon: aws-lambda]
}
User > API: HTTPS
API --> Fn: async [color: red]
```

```
// Flowchart: a bare name is a rectangle
Start [shape: oval]
Start > Load data > Ok? [shape: diamond]
Ok? > Load data: no
```

```
// Sequence
autoNumber on
User > API: login
activate API
alt [label: valid] {
  API --> User: token
} else [label: invalid] {
  API --> User: 401
}
deactivate API
```

```
// ER: the operator is the cardinality (> many to one, < one to many,
// - one to one, <> many to many)
users [color: blue] {
  id string pk
  team_id string fk
}
teams { id string pk, name string }
users.team_id > teams.id: member of
```

Connections use `>`, `<`, `<>` and `-`, or `-->`, `<--`, `<-->` and `--`
for dashed lines.

## Diagrams with an LLM

### The IA menu

No API key or backend: the app hands the work to any LLM chat and takes
the answer back.

1. **IA → Copiar prompt para LLM** copies a prompt with the syntax of the
   open diagram's type, the most used icon slugs and the current code (or a
   note to start from scratch).
2. Paste it into ChatGPT, Claude or any other chat and write your request
   at the end, under `## Request`.
3. **IA → Colar resposta da LLM…** takes the whole reply, pulls out its code
   block and shows whether it is valid. Then either replace the open diagram
   (undoable) or open it as a new one, named after its `title`.

### Straight from a chat, with llms.txt

The deployed app serves
[`llms.txt`](https://rianemilio.github.io/diagram-flow/llms.txt): the
syntax of every diagram type, the most used icons and how to return a
diagram as a link. Ask a chat with web access (Claude, ChatGPT) to read it
and draw what you need; it replies with a link like

```
https://rianemilio.github.io/diagram-flow/#code=title%20Shop%0AUser%20%3E%20API
```

that opens the code as a new diagram, laid out automatically. The code is
not checked before the link opens: the app shows any errors in the editor.

### MCP server for Claude Code

`mcp/` is a local MCP server that gives Claude the app's own tooling:

| Tool                  | What it does                                               |
| --------------------- | ---------------------------------------------------------- |
| `diagram_syntax`      | The syntax of a diagram type and the popular icons         |
| `search_icons`        | Searches all ~1,200 icons by name, category or slug        |
| `validate_diagram`    | Syntax errors and unknown icons, by line                   |
| `create_diagram_link` | Validates code and returns a link that opens it in the app |
| `read_diagram_link`   | Returns the code behind a share link, to edit it           |

It works through share links, so the app needs no changes and diagrams
stay in the browser. To use it:

1. `npm run build:mcp` builds it to `dist-mcp/server.js` (again after the
   app's code changes).
2. Run the app (`npm run dev`) and start Claude Code in this folder. It
   finds the server in `.mcp.json` and asks to approve it.
3. Ask for a diagram; Claude replies with a link. To change an existing
   one, paste its link (**Exportar → Copiar link do diagrama**) and say
   what to change.

Links point at `http://localhost:5173/`; set `DIAGRAM_APP_URL` to use
another address, such as the GitHub Pages one. For Claude Desktop, add the
same server with an absolute path to `dist-mcp/server.js`.

## Development

Requires Node.js 20 or later.

```sh
npm install
npm run dev      # dev server at http://localhost:5173
npm test         # unit tests (Vitest)
npm run lint
npm run format   # format src/ and mcp/ with Prettier (format:check to verify)
npm run build    # type-check and build to dist/
npm run build:mcp  # build the MCP server to dist-mcp/
```

With Docker, `docker compose up` runs the dev server on port 5173.

### Layout

- `src/dsl/` – parsers, serializer and layout for the code (`sequence/` and
  `er/` for those diagram types)
- `src/components/` – canvas, nodes, edges, panels, sidebar and header
- `src/hooks/` – stores (diagram, library, settings) and editor behavior
- `src/llm/` – the prompt for LLM chats, `llms.txt` and the icons they list
- `mcp/` – the MCP server and its tools
- `public/icons/` – icon files, listed at build time by a Vite plugin

## Deployment

Every push to `main` runs the tests, builds with `BASE_PATH` set to the
repository name and publishes `dist/` to GitHub Pages
(`.github/workflows/deploy.yml`).
