import { FaCopy, FaTrash } from "react-icons/fa";

export type ContextMenuState = {
  x: number;
  y: number;
  type: "pane" | "node";
  id?: string;
};

type Props = {
  menu: ContextMenuState;
  onCopyImage: () => void;
  onDeleteNode: (id: string) => void;
};

export const ContextMenu = ({ menu, onCopyImage, onDeleteNode }: Props) => {
  const nodeId = menu.type === "node" ? menu.id : undefined;
  return (
    <div
      style={{ top: menu.y, left: menu.x }}
      className="fixed z-50 bg-[#1e1e1e] border border-gray-700 rounded py-2 shadow-xl min-w-[150px]"
    >
      {menu.type === "pane" && (
        <button
          onClick={onCopyImage}
          className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-blue-600"
        >
          <FaCopy className="inline mr-2" />
          Copiar PNG
        </button>
      )}
      {nodeId && (
        <button
          onClick={() => onDeleteNode(nodeId)}
          className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500"
        >
          <FaTrash className="inline mr-2" />
          Deletar
        </button>
      )}
    </div>
  );
};
