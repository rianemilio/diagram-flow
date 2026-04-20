import { useState } from "react";
import {
  FaAws,
  FaRegSquare,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { SiPostgresql, SiRedis } from "react-icons/si";

const SIDEBAR_ITEMS = [
  { type: "zone", label: "Nova Zona", icon: <FaRegSquare />, color: "#3b82f6" },
  { type: "service", label: "AWS", icon: <FaAws />, iconId: "FaAws" },
  {
    type: "service",
    label: "Postgres",
    icon: <SiPostgresql />,
    iconId: "SiPostgresql",
  },
  { type: "service", label: "Redis", icon: <SiRedis />, iconId: "SiRedis" },
];

export const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);

  const onDragStart = (event: React.DragEvent, nodeType: string, data: any) => {
    event.dataTransfer.setData(
      "application/reactflow",
      JSON.stringify({ nodeType, ...data }),
    );
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div
      className="relative h-full flex-shrink-0 z-20"
      style={{ width: isOpen ? "256px" : "0px", transition: "width 0.3s ease" }}
    >
      <aside
        className="absolute top-0 left-0 h-full bg-[#18181B] border-r border-gray-800 flex flex-col"
        style={{
          width: "256px",
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s ease",
        }}
      >
        <div className="p-4 flex flex-col h-full">
          <h2 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-4">
            Componentes
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {SIDEBAR_ITEMS.map((item, index) => (
              <div
                key={index}
                draggable
                onDragStart={(e) =>
                  onDragStart(e, item.type, {
                    label: item.label,
                    icon: item.iconId,
                    color: item.color,
                  })
                }
                className="flex flex-col items-center justify-center p-3 rounded-lg bg-[#252525] border border-gray-700 cursor-grab hover:border-blue-500 transition-all gap-2 text-gray-300 hover:text-white shadow-sm"
              >
                <span className="text-2xl">{item.icon}</span>
                <span className="text-[10px] font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute top-1/2 -translate-y-1/2 -right-6 w-6 h-16 bg-[#18181B] border-y border-r border-gray-800 text-gray-400 rounded-r-md flex items-center justify-center hover:text-white hover:bg-[#252525] transition-colors cursor-pointer shadow-lg"
        title={isOpen ? "Ocultar painel" : "Mostrar painel"}
      >
        {isOpen ? <FaChevronLeft size={10} /> : <FaChevronRight size={10} />}
      </button>
    </div>
  );
};
