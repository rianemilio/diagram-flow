import { lazy, Suspense, useCallback, useMemo, useState } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { useDiagramStore } from "./hooks/useDiagramStore";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useClipboard } from "./hooks/useClipboard";
import { Sidebar } from "./components/sidebar/Sidebar";
import { Header } from "./components/layout/Header";
import { DiagramCanvas } from "./components/canvas/DiagramCanvas";
import { useCodeSync } from "./hooks/useCodeSync";
import { useSequence } from "./hooks/useSequence";
import { useLibrary } from "./hooks/useLibrary";
import { useOpenSharedLink } from "./hooks/useSharedLink";
import { HelpDialog } from "./components/help/HelpDialog";
import { isCodeDrawn } from "./utils/diagramType";
import { SequenceCanvas } from "./components/sequence/SequenceCanvas";

// CodeMirror is only needed in code mode, so it loads on first use.
const CodePanel = lazy(() =>
  import("./components/code/CodePanel").then((m) => ({ default: m.CodePanel })),
);

function FlowEditor() {
  const { history, undo, redo, mode, diagramType } = useDiagramStore();
  useOpenSharedLink();
  const codeSync = useCodeSync();
  const sequence = useSequence();
  const isSequence = diagramType === "sequence";
  const codeDrawn = isCodeDrawn(diagramType);
  const codeMode = mode === "code";

  const [helpOpen, setHelpOpen] = useState(false);
  const openHelp = useCallback(() => setHelpOpen(true), []);
  const closeHelp = useCallback(() => setHelpOpen(false), []);

  const clipboard = useClipboard();
  const shortcuts = useMemo(
    () => ({
      // "?" needs Shift on most layouts, so both spellings count.
      "?": openHelp,
      "shift+?": openHelp,
      "mod+z": undo,
      "mod+shift+z": redo,
      "mod+y": redo,
      "mod+a": clipboard.selectAll,
      // New nodes come from the code, not from pasting, in code mode and
      // in diagrams drawn from their code.
      ...(codeMode || codeDrawn
        ? {}
        : {
            "mod+c": clipboard.copy,
            "mod+v": clipboard.paste,
            "mod+d": clipboard.duplicate,
          }),
    }),
    [undo, redo, clipboard, codeMode, codeDrawn, openHelp],
  );
  useKeyboardShortcuts(shortcuts);

  return (
    <div className="w-screen h-screen bg-canvas text-fg flex flex-col select-none overflow-hidden">
      <Header
        onNew={() => useLibrary.getState().create()}
        onUndo={undo}
        onRedo={redo}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onResetLayout={codeSync.resetLayout}
        onHelp={openHelp}
      />

      <div className="flex flex-grow relative overflow-hidden">
        <Sidebar />
        {codeMode && (
          <Suspense
            fallback={
              <div className="w-[380px] shrink-0 border-r border-line" />
            }
          >
            <CodePanel
              errors={isSequence ? sequence.errors : codeSync.errors}
            />
          </Suspense>
        )}
        {isSequence ? (
          <SequenceCanvas
            nodes={sequence.nodes}
            codeMode={codeMode}
            title={sequence.title}
          />
        ) : (
          <DiagramCanvas
            codeMode={codeMode || codeDrawn}
            annotations={
              codeMode || codeDrawn
                ? { title: codeSync.title, legend: codeSync.legend }
                : undefined
            }
          />
        )}
      </div>
      {helpOpen && <HelpDialog onClose={closeHelp} />}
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
