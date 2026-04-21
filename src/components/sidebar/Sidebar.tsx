import { useState, useMemo } from "react";
import {
  FaRegSquare,
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
} from "react-icons/fa";
import { getIconList } from "../../utils/iconRegistry";

// Pegamos todos os ícones da AWS e GCP automaticamente!
const ALL_ICONS = getIconList();

export const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"AWS" | "GCP">("AWS");

  // Filtra os ícones por Cloud e pela pesquisa digitada
  const filteredIcons = useMemo(() => {
    return ALL_ICONS.filter(
      (icon) =>
        icon.provider === activeTab &&
        icon.id.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [searchTerm, activeTab]);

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
      style={{ width: isOpen ? "280px" : "0px", transition: "width 0.3s ease" }}
    >
      <aside
        className="absolute top-0 left-0 h-full bg-[#18181B] border-r border-gray-800 flex flex-col"
        style={{
          width: "280px",
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s ease",
        }}
      >
        <div className="p-4 flex flex-col h-full gap-4">
          <h2 className="text-gray-400 text-xs font-bold uppercase tracking-widest">
            Componentes
          </h2>

          {/* BOTÃO FIXO: NOVA ZONA */}
          <div
            draggable
            onDragStart={(e) =>
              onDragStart(e, "zone", { label: "NOVA ZONA", color: "#3b82f6" })
            }
            className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 cursor-grab hover:bg-blue-500/20 transition-all text-blue-400"
          >
            <FaRegSquare className="text-xl" />
            <span className="text-xs font-bold">Criar Nova Zona</span>
          </div>

          <hr className="border-gray-800" />

          {/* ABAS (AWS / GCP) */}
          <div className="flex bg-[#121212] p-1 rounded-md border border-gray-800">
            <button
              onClick={() => setActiveTab("AWS")}
              className={`flex-1 py-1.5 text-xs font-bold rounded ${activeTab === "AWS" ? "bg-[#252525] text-[#FF9900]" : "text-gray-500 hover:text-gray-300"}`}
            >
              AWS
            </button>
            <button
              onClick={() => setActiveTab("GCP")}
              className={`flex-1 py-1.5 text-xs font-bold rounded ${activeTab === "GCP" ? "bg-[#252525] text-[#4285F4]" : "text-gray-500 hover:text-gray-300"}`}
            >
              GCP
            </button>
          </div>

          {/* BARRA DE PESQUISA */}
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs" />
            <input
              type="text"
              placeholder="Buscar serviço..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#121212] border border-gray-800 rounded-md py-2 pl-8 pr-3 text-xs text-gray-200 outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          {/* LISTA DINÂMICA DE ÍCONES (COM SCROLL) */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10">
            {/* O grid agora fica dentro, com content-start para não esticar itens se houver poucos */}
            <div className="grid grid-cols-3 gap-2 content-start">
              {filteredIcons.map((icon) => (
                <div
                  key={icon.id}
                  draggable
                  onDragStart={(e) =>
                    onDragStart(e, "service", { label: icon.id, icon: icon.id })
                  }
                  // Adicionamos h-24, justify-between e cuidamos do overflow do texto
                  className="flex flex-col items-center justify-between p-2 h-24 rounded-lg bg-[#252525] border border-gray-800 cursor-grab hover:border-blue-500 hover:bg-[#2A2A2D] transition-all gap-1 group overflow-hidden"
                  title={icon.id}
                >
                  <div className="flex-1 flex items-center justify-center w-full">
                    <img
                      src={icon.url}
                      alt={icon.id}
                      className="max-w-[32px] max-h-[32px] object-contain group-hover:scale-110 transition-transform"
                    />
                  </div>
                  <span className="text-[9px] text-center text-gray-400 group-hover:text-gray-200 truncate w-full leading-tight">
                    {icon.id}
                  </span>
                </div>
              ))}

              {filteredIcons.length === 0 && (
                <div className="col-span-3 text-center text-gray-500 text-xs py-8">
                  Nenhum serviço encontrado.
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute top-1/2 -translate-y-1/2 -right-6 w-6 h-16 bg-[#18181B] border-y border-r border-gray-800 text-gray-400 rounded-r-md flex items-center justify-center hover:text-white hover:bg-[#252525] transition-colors cursor-pointer shadow-lg"
      >
        {isOpen ? <FaChevronLeft size={10} /> : <FaChevronRight size={10} />}
      </button>
    </div>
  );
};
