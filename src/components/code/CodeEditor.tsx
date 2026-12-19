import { useEffect, useRef, type RefObject } from "react";
import { basicSetup } from "codemirror";
import { EditorView, placeholder } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { linter, lintGutter, type Diagnostic } from "@codemirror/lint";
import { parse } from "../../dsl/parser";
import { parseSequence } from "../../dsl/sequence/parser";
import { parseEr } from "../../dsl/er/parser";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { dslSupport } from "./dslLanguage";
import { editorTheme } from "./editorTheme";
import { unknownIcons } from "./iconCheck";

const EXAMPLE = `// Example
direction right

User [icon: user]
AWS [color: orange] {
  API [icon: aws-api-gateway]
  Fn [icon: aws-lambda]
  DB [icon: aws-dynamodb]
}

User > API: HTTPS
API > Fn > DB`;

const diagnostics = linter(
  (view): Diagnostic[] => {
    const doc = view.state.doc;
    const { diagramType } = useDiagramStore.getState();
    const parser =
      diagramType === "sequence"
        ? parseSequence
        : diagramType === "er"
          ? parseEr
          : parse;
    const errors = parser(doc.toString()).errors.map((e) => ({
      ...e,
      severity: "error" as const,
    }));
    const warnings = unknownIcons(doc.toString()).map((w) => ({
      ...w,
      severity: "warning" as const,
    }));
    return [...errors, ...warnings].map(({ line, message, severity }) => {
      const { from, to } = doc.line(Math.min(line, doc.lines));
      return { from, to, message, severity };
    });
  },
  { delay: 300 },
);

type Props = {
  value: string;
  onChange: (value: string) => void;
  // Lets the panel move the cursor, e.g. to the line of an error.
  viewRef: RefObject<EditorView | null>;
};

export const CodeEditor = ({ value, onChange, viewRef }: Props) => {
  const host = useRef<HTMLDivElement>(null);
  const latestOnChange = useRef(onChange);

  useEffect(() => {
    latestOnChange.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          dslSupport,
          diagnostics,
          lintGutter(),
          editorTheme,
          placeholder(EXAMPLE),
          EditorView.lineWrapping,
          EditorView.updateListener.of((update) => {
            if (update.docChanged)
              latestOnChange.current(update.state.doc.toString());
          }),
        ],
      }),
    });
    viewRef.current = editor;
    return () => editor.destroy();
    // The editor owns the text once created; later values sync below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Text replaced from outside (switching modes, "New"), not typed here.
  useEffect(() => {
    const editor = viewRef.current;
    if (!editor || editor.state.doc.toString() === value) return;
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: value },
    });
  }, [value, viewRef]);

  return <div ref={host} className="h-full overflow-hidden" />;
};
