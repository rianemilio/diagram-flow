import {
  awsIconName,
  azureIconName,
  gcpIconName,
  gcpLegacyIconName,
  type IconName,
} from "./iconNaming";
import { genericIconById } from "./genericIcons";
import { TECH_ICONS } from "./techIcons";
import type { Theme } from "../hooks/useTheme";

const awsModules = import.meta.glob<string>(
  "../assets/aws/Architecture-Service-Icons/**/*_64.svg",
  { eager: true, query: "?url", import: "default" },
);
const gcpModules = import.meta.glob<string>("../assets/gcp/*/SVG/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});
// Google only redraws its core products; the rest keep the older style.
const gcpLegacyModules = import.meta.glob<string>(
  "../assets/gcp-legacy/*.svg",
  { eager: true, query: "?url", import: "default" },
);
const azureModules = import.meta.glob<string>("../assets/azure/*/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

export type CloudIcon = IconName & {
  id: string;
  provider: "AWS" | "GCP" | "Azure" | "Tech";
  category: string;
  url: string;
  darkUrl?: string;
};

const registry: Record<string, CloudIcon> = {};

// Some icons appear under two categories; the first one wins.
const register = (icon: Omit<CloudIcon, "id">) => {
  registry[icon.slug] ??= { ...icon, id: icon.slug };
};

for (const [path, url] of Object.entries(awsModules)) {
  const filename = path.split("/").pop() ?? "";
  if (filename.includes("_Dark_")) continue;
  const category = path.match(/Arch_([\w-]+)\//)?.[1].replace(/-/g, " ") ?? "Outros";
  register({ ...awsIconName(filename), provider: "AWS", category, url });
}

for (const [path, url] of Object.entries(gcpModules)) {
  const productFolder = path.split("/").at(-3) ?? "";
  register({ ...gcpIconName(productFolder), provider: "GCP", category: "Geral", url });
}

// After the core set, so a product in both keeps its current icon.
for (const [path, url] of Object.entries(gcpLegacyModules)) {
  const folder = path
    .split("/")
    .pop()!
    .replace(/\.svg$/, "");
  const name = gcpLegacyIconName(folder);
  register({ ...name, provider: "GCP", category: "Mais produtos", url });
}

for (const [path, url] of Object.entries(azureModules)) {
  const [folder, filename] = path.split("/").slice(-2);
  const category = folder
    .replace(/-/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
  register({ ...azureIconName(filename), provider: "Azure", category, url });
}

for (const icon of TECH_ICONS) register({ ...icon, provider: "Tech" });

export const iconRegistry = registry;
export const getIconList = () =>
  Object.values(registry).sort((a, b) => a.label.localeCompare(b.label));

export const isKnownIcon = (icon: string) =>
  Boolean(registry[icon] || genericIconById[icon]);

export const iconUrl = (icon: CloudIcon, theme: Theme) =>
  (theme === "dark" && icon.darkUrl) || icon.url;
