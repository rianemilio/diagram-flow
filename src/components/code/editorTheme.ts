import { EditorView } from "@codemirror/view";

// Matches the app's dark surfaces.
export const editorTheme = EditorView.theme(
  {
    "&": {
      height: "100%",
      fontSize: "13px",
      backgroundColor: "#121212",
      color: "#e5e7eb",
    },
    ".cm-scroller": {
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
    },
    ".cm-content": { caretColor: "#60a5fa" },
    ".cm-gutters": {
      backgroundColor: "#121212",
      color: "#4b5563",
      border: "none",
    },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#1f1f23" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
      backgroundColor: "#1e3a5f !important",
    },
    ".cm-tooltip": { backgroundColor: "#18181b", border: "1px solid #374151" },
  },
  { dark: true },
);
