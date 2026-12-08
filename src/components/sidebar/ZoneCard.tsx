import { FaRegSquare } from "react-icons/fa";
import { startDrag } from "./drag";

export const ZoneCard = () => (
  <div
    draggable
    onDragStart={(e) =>
      startDrag(e, { nodeType: "zone", label: "NOVA ZONA", color: "#3b82f6" })
    }
    className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 cursor-grab hover:bg-blue-500/20 transition-all text-blue-400"
  >
    <FaRegSquare className="text-xl" />
    <span className="text-xs font-bold">Criar Nova Zona</span>
  </div>
);
