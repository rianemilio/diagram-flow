# Diagram Flow

**English** | [Português](README.pt-BR.md)

A browser app for drawing architecture diagrams, flowcharts and sequence
diagrams, either on a canvas or as code. The code syntax follows
[Eraser](https://www.eraser.io/)'s diagram-as-code.

Live at <https://rianemilio.github.io/diagram-flow/>. Diagrams are saved in
the browser; nothing is sent to a server.

![Diagram Flow in code mode, with an AWS architecture diagram](.github/screenshot.png)

## Features

- **Three diagram types**, chosen per diagram:
  - **Architecture**: cloud services with AWS, Azure, GCP and technology
    icons, nested groups and labeled connections.
  - **Flowchart**: steps drawn as shapes (diamond, cylinder, document…).
  - **Sequence**: actors, messages, activations and `loop` / `alt` / `opt` /
    `par` / `break` blocks.
- **Two modes**:
  - **Freeform**: draw on the canvas, with a palette, properties panel,
    undo/redo, copy/paste and grid snapping.
  - **Code**: write the diagram; it is laid out automatically (ELK for
    architecture and flowcharts, rows and columns for sequences). Nodes can
    still be moved by hand, and "Reset layout" undoes that.
  - Sequence diagrams can also be edited on the canvas; each edit rewrites
    their code.
- **Styles**: light and dark themes, plus Eraser's `colorMode`, `styleMode`
  and `typeface`, including a hand-drawn look (`typeface rough`).
- **Several diagrams**, kept in the browser, with import of code files.
- **Export** to PNG or SVG (all or the selection), copy as PNG, download the
  code, or copy a **share link** that carries the whole diagram in the URL
  fragment.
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

Connections use `>`, `<`, `<>` and `-`, or `-->`, `<--`, `<-->` and `--`
for dashed lines.

## Development

Requires Node.js 20 or later.

```sh
npm install
npm run dev      # dev server at http://localhost:5173
npm test         # unit tests (Vitest)
npm run lint
npm run format   # format src/ with Prettier (format:check to verify)
npm run build    # type-check and build to dist/
```

With Docker, `docker compose up` runs the dev server on port 5173.

### Layout

- `src/dsl/` – parsers, serializer and layout for the code (`sequence/` for
  sequence diagrams)
- `src/components/` – canvas, nodes, edges, panels, sidebar and header
- `src/hooks/` – stores (diagram, library, settings) and editor behavior
- `public/icons/` – icon files, listed at build time by a Vite plugin

## Deployment

Every push to `main` runs the tests, builds with `BASE_PATH` set to the
repository name and publishes `dist/` to GitHub Pages
(`.github/workflows/deploy.yml`).
