import { EditorView } from "@codemirror/view";

// Follows the app theme through its color tokens.
export const editorTheme = EditorView.theme(
  {
    "&": {
      height: "100%",
      fontSize: "13px",
      backgroundColor: "var(--color-canvas)",
      color: "var(--color-fg)",
    },
    ".cm-scroller": {
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
    },
    ".cm-content": { caretColor: "#60a5fa" },
    ".cm-gutters": {
      backgroundColor: "var(--color-canvas)",
      color: "var(--color-fg-subtle)",
      border: "none",
    },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "var(--color-card-hover)" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
      backgroundColor: "var(--color-selection) !important",
    },
    ".cm-tooltip": {
      backgroundColor: "var(--color-panel)",
      border: "1px solid var(--color-line-strong)",
    },
  },
);
