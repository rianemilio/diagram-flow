import type { EditorView } from "@codemirror/view";

// Puts the cursor at the start of a line, scrolled into view.
export function goToLine(view: EditorView, line: number) {
  const { doc } = view.state;
  const { from } = doc.line(Math.min(Math.max(line, 1), doc.lines));
  view.dispatch({ selection: { anchor: from }, scrollIntoView: true });
  view.focus();
}
