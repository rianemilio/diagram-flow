import { lazy, Suspense, useMemo } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { useDiagramStore } from "./hooks/useDiagramStore";
import { useImageExport } from "./hooks/useImageExport";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useClipboard } from "./hooks/useClipboard";
import { Sidebar } from "./components/sidebar/Sidebar";
import { Header } from "./components/layout/Header";
import { DiagramCanvas } from "./components/canvas/DiagramCanvas";
import { useCodeSync } from "./hooks/useCodeSync";

// CodeMirror is only needed in code mode, so it loads on first use.
const CodePanel = lazy(() =>
  import("./components/code/CodePanel").then((m) => ({ default: m.CodePanel })),
);

function FlowEditor() {
  const { history, undo, redo, clearDiagram, mode } = useDiagramStore();
  const { downloadImage } = useImageExport();
  const { errors, resetLayout, title, legend } = useCodeSync();
  const codeMode = mode === "code";

  const clipboard = useClipboard();
  const shortcuts = useMemo(
    () => ({
      "mod+z": undo,
      "mod+shift+z": redo,
      "mod+y": redo,
      "mod+a": clipboard.selectAll,
      // In code mode new nodes come from the code, not from pasting.
      ...(codeMode
        ? {}
        : {
            "mod+c": clipboard.copy,
            "mod+v": clipboard.paste,
            "mod+d": clipboard.duplicate,
          }),
    }),
    [undo, redo, clipboard, codeMode],
  );
  useKeyboardShortcuts(shortcuts);

  return (
    <div className="w-screen h-screen bg-canvas text-fg flex flex-col select-none overflow-hidden">
      <Header
        onNew={clearDiagram}
        onExport={downloadImage}
        onUndo={undo}
        onRedo={redo}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onResetLayout={resetLayout}
      />

      <div className="flex flex-grow relative overflow-hidden">
        <Sidebar />
        {codeMode && (
          <Suspense
            fallback={
              <div className="w-[380px] shrink-0 border-r border-line" />
            }
          >
            <CodePanel errors={errors} />
          </Suspense>
        )}
        <DiagramCanvas
          codeMode={codeMode}
          annotations={codeMode ? { title, legend } : undefined}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}
