import { useMemo } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { useDiagramStore } from "./hooks/useDiagramStore";
import { useImageExport } from "./hooks/useImageExport";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useClipboard } from "./hooks/useClipboard";
import { Sidebar } from "./components/sidebar/Sidebar";
import { Header } from "./components/layout/Header";
import { DiagramCanvas } from "./components/canvas/DiagramCanvas";

function FlowEditor() {
  const { history, undo, redo, clearDiagram } = useDiagramStore();
  const { downloadImage } = useImageExport();

  const clipboard = useClipboard();
  const shortcuts = useMemo(
    () => ({
      "mod+z": undo,
      "mod+shift+z": redo,
      "mod+y": redo,
      "mod+c": clipboard.copy,
      "mod+v": clipboard.paste,
      "mod+d": clipboard.duplicate,
      "mod+a": clipboard.selectAll,
    }),
    [undo, redo, clipboard],
  );
  useKeyboardShortcuts(shortcuts);

  return (
    <div className="w-screen h-screen bg-[#121212] flex flex-col select-none overflow-hidden">
      <Header
        onNew={clearDiagram}
        onExport={downloadImage}
        onUndo={undo}
        onRedo={redo}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
      />

      <div className="flex flex-grow relative overflow-hidden">
        <Sidebar />
        <DiagramCanvas />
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
