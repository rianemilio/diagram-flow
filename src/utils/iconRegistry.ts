import {
  awsIconName,
  azureIconName,
  gcpIconName,
  type IconName,
} from "./iconNaming";
import { genericIconById } from "./genericIcons";

const awsModules = import.meta.glob<string>(
  "../assets/aws/Architecture-Service-Icons/**/*_64.svg",
  { eager: true, query: "?url", import: "default" },
);
const gcpModules = import.meta.glob<string>("../assets/gcp/*/SVG/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});
const azureModules = import.meta.glob<string>("../assets/azure/*/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

export type CloudIcon = IconName & {
  id: string;
  provider: "AWS" | "GCP" | "Azure";
  category: string;
  url: string;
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

for (const [path, url] of Object.entries(azureModules)) {
  const [folder, filename] = path.split("/").slice(-2);
  const category = folder
    .replace(/-/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
  register({ ...azureIconName(filename), provider: "Azure", category, url });
}

export const iconRegistry = registry;
export const getIconList = () =>
  Object.values(registry).sort((a, b) => a.label.localeCompare(b.label));

export const isKnownIcon = (icon: string) =>
  Boolean(registry[icon] || genericIconById[icon]);
