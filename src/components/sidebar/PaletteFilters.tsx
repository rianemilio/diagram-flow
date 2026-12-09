import { FaSearch } from "react-icons/fa";
import { Select } from "../ui/Select";
import type { Tab } from "./paletteFilter";

// Each provider's tab is highlighted in its brand color.
const TABS: { id: Tab; activeClass: string }[] = [
  { id: "Geral", activeClass: "text-fg" },
  { id: "AWS", activeClass: "text-[#FF9900]" },
  { id: "Azure", activeClass: "text-[#0089D6]" },
  { id: "GCP", activeClass: "text-[#4285F4]" },
];

type Props = {
  tab: Tab;
  onTab: (tab: Tab) => void;
  term: string;
  onTerm: (term: string) => void;
  category: string;
  categories: string[];
  onCategory: (category: string) => void;
};

export const PaletteFilters = (props: Props) => (
  <>
    <div className="flex bg-canvas p-1 rounded-md border border-line">
      {TABS.map(({ id, activeClass }) => (
        <button
          key={id}
          onClick={() => props.onTab(id)}
          className={`flex-1 py-1.5 text-xs font-bold rounded ${props.tab === id ? `bg-card ${activeClass}` : "text-fg-subtle hover:text-fg-muted"}`}
        >
          {id}
        </button>
      ))}
    </div>
    <div className="flex flex-col gap-2">
      <div className="relative">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle text-xs" />
        <input
          type="text"
          placeholder="Buscar por serviço ou categoria..."
          value={props.term}
          onChange={(e) => props.onTerm(e.target.value)}
          className="w-full bg-canvas border border-line rounded-md py-2 pl-8 pr-3 text-xs text-fg outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      <Select
        value={props.category}
        options={props.categories.map((cat) => ({ value: cat, label: cat }))}
        onChange={props.onCategory}
        className="w-full"
      />
    </div>
  </>
);
