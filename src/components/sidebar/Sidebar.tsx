import { useState, useMemo } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";
import {
  ALL_CATEGORIES,
  categoriesOf,
  filterIcons,
  iconsForTab,
  type Tab,
} from "./paletteFilter";
import { PaletteFilters } from "./PaletteFilters";
import { IconGrid } from "./IconGrid";
import { ZoneCard } from "./ZoneCard";
import { ShapeGrid } from "./ShapeGrid";
import { TableCard } from "./TableCard";
import { useDiagramStore } from "../../hooks/useDiagramStore";

const WIDTH = "280px";

export const Sidebar = () => {
  const codeMode = useIsCodeMode();
  const diagramType = useDiagramStore((s) => s.diagramType);
  const flowchart = diagramType === "flowchart";
  const [isOpen, setIsOpen] = useState(true);
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState<Tab>("Geral");
  const [category, setCategory] = useState(ALL_CATEGORIES);

  const selectTab = (next: Tab) => {
    setTab(next);
    setCategory(ALL_CATEGORIES);
    setTerm("");
  };

  const tabIcons = useMemo(() => iconsForTab(tab), [tab]);
  const categories = useMemo(() => categoriesOf(tabIcons), [tabIcons]);
  const icons = useMemo(
    () => filterIcons(tabIcons, term, category),
    [tabIcons, term, category],
  );

  return (
    <div
      className="relative h-full flex-shrink-0 z-20"
      style={{ width: isOpen ? WIDTH : "0px", transition: "width 0.3s ease" }}
    >
      <aside
        className="absolute top-0 left-0 h-full bg-panel border-r border-line flex flex-col"
        style={{
          width: WIDTH,
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s ease",
        }}
      >
        <div className="p-4 flex flex-col h-full gap-4">
          <h2 className="text-fg-muted text-xs font-bold uppercase tracking-widest">
            Componentes
          </h2>
          {!codeMode && diagramType !== "sequence" && diagramType !== "er" && (
            <ZoneCard />
          )}
          {flowchart && <ShapeGrid />}
          {diagramType === "architecture" && <ShapeGrid only={["text"]} />}
          {diagramType === "er" ? (
            <>
              <TableCard />
              <p className="text-xs text-fg-subtle">
                Ligue duas tabelas arrastando de uma alça, ou escreva tudo no
                modo Código.
              </p>
            </>
          ) : (
            <>
              <hr className="border-line" />
              <PaletteFilters
                tab={tab}
                onTab={selectTab}
                term={term}
                onTerm={setTerm}
                category={category}
                categories={categories}
                onCategory={setCategory}
              />
              <IconGrid icons={icons} />
            </>
          )}
        </div>
      </aside>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute top-1/2 -translate-y-1/2 -right-6 w-6 h-16 bg-panel border-y border-r border-line text-fg-muted rounded-r-md flex items-center justify-center hover:text-fg hover:bg-card transition-colors cursor-pointer shadow-lg"
      >
        {isOpen ? <FaChevronLeft size={10} /> : <FaChevronRight size={10} />}
      </button>
    </div>
  );
};
