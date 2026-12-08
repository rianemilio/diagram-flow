import { iconRegistry, iconUrl } from "../../utils/iconRegistry";
import { useTheme } from "../../hooks/useTheme";
import { genericIconById } from "../../utils/genericIcons";

// A cloud icon image or a generic icon, or nothing when the id is unknown.
// Generic glyphs carry no padding of their own, so they draw a bit smaller.
export function ServiceIcon({ icon, label }: { icon: string; label: string }) {
  const theme = useTheme((s) => s.theme);
  const cloud = iconRegistry[icon];
  if (cloud)
    return (
      <img
        src={iconUrl(cloud, theme)}
        alt={label}
        className="w-full h-full object-contain"
      />
    );
  const generic = genericIconById[icon];
  if (!generic) return null;
  return <generic.Icon className={`w-[88%] h-[88%] ${generic.colorClass}`} />;
}
