import { useState, useMemo } from "react";
import {
  FaRegSquare,
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
} from "react-icons/fa";
import { getIconList, type CloudIcon } from "../../utils/iconRegistry";
import { GENERIC_ICONS, type GenericIcon } from "../../utils/genericIcons";
import { withoutVendorPrefix } from "../../utils/iconNaming";
import { iconToCode } from "../../utils/genericIcons";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";
import { appendNode } from "../../dsl/insert";
import type { DragPayload } from "../../types/diagram";

type Tab = "AWS" | "GCP" | "Geral";
type PaletteIcon = CloudIcon | GenericIcon;

const ALL_ICONS = getIconList();

const onDragStart = (event: React.DragEvent, payload: DragPayload) => {
  event.dataTransfer.setData("application/reactflow", JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "move";
};

// In code mode an icon is added by writing it, so a click appends its
// declaration to the code instead of dragging a node onto the canvas.
const addToCode = (icon: PaletteIcon) => {
  const { source, setSource } = useDiagramStore.getState();
  setSource(
    appendNode(source, withoutVendorPrefix(icon.label), iconToCode(icon.id)),
  );
};

export const Sidebar = () => {
  const codeMode = useIsCodeMode();
  const [isOpen, setIsOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("Geral");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");

  const selectTab = (tab: Tab) => {
    setActiveTab(tab);
    setSelectedCategory("Todas");
    setSearchTerm("");
  };

  const tabIcons = useMemo<PaletteIcon[]>(
    () =>
      activeTab === "Geral"
        ? GENERIC_ICONS
        : ALL_ICONS.filter((i) => i.provider === activeTab),
    [activeTab],
  );

  const categories = useMemo(
    () => [
      "Todas",
      ...Array.from(new Set(tabIcons.map((i) => i.category))).sort(),
    ],
    [tabIcons],
  );

  const filteredIcons = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return tabIcons.filter(
      (icon) =>
        (selectedCategory === "Todas" || icon.category === selectedCategory) &&
        (icon.label.toLowerCase().includes(term) ||
          icon.category.toLowerCase().includes(term)),
    );
  }, [tabIcons, searchTerm, selectedCategory]);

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

          {!codeMode && (
            <div
              draggable
              onDragStart={(e) =>
                onDragStart(e, {
                  nodeType: "zone",
                  label: "NOVA ZONA",
                  color: "#3b82f6",
                })
              }
              className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 cursor-grab hover:bg-blue-500/20 transition-all text-blue-400"
            >
              <FaRegSquare className="text-xl" />
              <span className="text-xs font-bold">Criar Nova Zona</span>
            </div>
          )}

          <hr className="border-gray-800" />

          <div className="flex bg-[#121212] p-1 rounded-md border border-gray-800">
            <button
              onClick={() => selectTab("Geral")}
              className={`flex-1 py-1.5 text-xs font-bold rounded ${activeTab === "Geral" ? "bg-[#252525] text-white" : "text-gray-500 hover:text-gray-300"}`}
            >
              Geral
            </button>
            <button
              onClick={() => selectTab("AWS")}
              className={`flex-1 py-1.5 text-xs font-bold rounded ${activeTab === "AWS" ? "bg-[#252525] text-[#FF9900]" : "text-gray-500 hover:text-gray-300"}`}
            >
              AWS
            </button>
            <button
              onClick={() => selectTab("GCP")}
              className={`flex-1 py-1.5 text-xs font-bold rounded ${activeTab === "GCP" ? "bg-[#252525] text-[#4285F4]" : "text-gray-500 hover:text-gray-300"}`}
            >
              GCP
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs" />
              <input
                type="text"
                placeholder="Buscar por serviço ou categoria..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#121212] border border-gray-800 rounded-md py-2 pl-8 pr-3 text-xs text-gray-200 outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-[#121212] border border-gray-800 rounded-md py-1.5 px-2 text-xs text-gray-400 outline-none focus:border-blue-500 transition-colors cursor-pointer custom-scrollbar"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10">
            <div className="grid grid-cols-3 gap-2 content-start">
              {filteredIcons.map((icon) => (
                <div
                  key={icon.id}
                  draggable={!codeMode}
                  onClick={codeMode ? () => addToCode(icon) : undefined}
                  onDragStart={(e) =>
                    onDragStart(e, {
                      nodeType: "service",
                      label: icon.label,
                      icon: icon.id,
                    })
                  }
                  className={`flex flex-col items-center justify-between px-1 py-2 h-24 rounded-lg bg-[#252525] border border-gray-800 ${codeMode ? "cursor-pointer" : "cursor-grab"} hover:border-blue-500 hover:bg-[#2A2A2D] transition-all gap-1 group overflow-hidden relative`}
                  title={
                    codeMode
                      ? `Adicionar ao código: [icon: ${iconToCode(icon.id)}]`
                      : `${icon.label} (${icon.category})`
                  }
                >
                  <div className="flex-1 flex items-center justify-center w-full">
                    {"url" in icon ? (
                      <img
                        src={icon.url}
                        alt={icon.id}
                        className="max-w-[32px] max-h-[32px] object-contain group-hover:scale-110 transition-transform"
                      />
                    ) : (
                      <icon.Icon
                        className={`w-7 h-7 ${icon.colorClass} group-hover:scale-110 transition-transform`}
                      />
                    )}
                  </div>
                  <span className="text-[10px] text-center text-gray-400 group-hover:text-gray-200 line-clamp-3 break-words w-full leading-tight">
                    {withoutVendorPrefix(icon.label)}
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
