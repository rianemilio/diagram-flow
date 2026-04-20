import { FaAws, FaRegSquare } from "react-icons/fa";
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
  const onDragStart = (event: React.DragEvent, nodeType: string, data: any) => {
    event.dataTransfer.setData(
      "application/reactflow",
      JSON.stringify({ nodeType, ...data }),
    );
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside className="w-64 border-r border-gray-800 bg-[#18181B] p-4 flex flex-col gap-4">
      <h2 className="text-gray-400 text-xs font-bold uppercase tracking-widest">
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
            className="flex flex-col items-center justify-center p-3 rounded-lg bg-[#252525] border border-gray-700 cursor-grab hover:border-blue-500 transition-all gap-2 text-gray-300 hover:text-white"
          >
            <span className="text-2xl">{item.icon}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <p className="text-[10px] text-blue-400 leading-tight">
          Dica: Arraste os itens para o canvas para começar a desenhar.
        </p>
      </div>
    </aside>
  );
};
