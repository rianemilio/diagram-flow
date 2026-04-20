import { ReactFlow, Background, Controls, MiniMap } from "@xyflow/react";
import { useDiagramStore } from "./hooks/useDiagramStore";
import { ZoneNode } from "./components/nodes/ZoneNode";
import { ServiceNode } from "./components/nodes/ServiceNode";

const nodeTypes = {
  zone: ZoneNode,
  service: ServiceNode,
};

function App() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect } =
    useDiagramStore();

  return (
    <div className="w-screen h-screen bg-[#121212] flex flex-col">
      <header className="w-full h-14 border-b border-gray-800 bg-[#18181B] flex items-center px-6 z-10 shrink-0">
        <h1 className="text-white font-bold tracking-widest text-sm">
          Diagram Flow
        </h1>
      </header>

      <div className="flex-grow w-full relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          colorMode="dark"
        >
          <Background color="#555" gap={20} size={1} />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
    </div>
  );
}

export default App;
