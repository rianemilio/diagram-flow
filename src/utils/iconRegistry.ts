import {
  awsIconName,
  azureIconName,
  gcpIconName,
  gcpLegacyIconName,
  type IconName,
} from "./iconNaming";
import { genericIconById } from "./genericIcons";
import { FILE_LOGOS, TECH_ICONS } from "./techIcons";
import type { Theme } from "../hooks/useTheme";

import manifest from "virtual:icon-manifest";

// Icons are plain files in public/icons; the manifest lists them.
const publicUrl = (provider: string, file: string) =>
  encodeURI(`${import.meta.env.BASE_URL}icons/${provider}/${file}`);

const filesOf = (provider: string) =>
  (manifest[provider] ?? []).map((file) => ({
    file,
    url: publicUrl(provider, file),
  }));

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

// aws/<Arch_Category>/<icon>.svg
for (const { file, url } of filesOf("aws")) {
  const [folder, filename] = file.split("/");
  if (filename.includes("_Dark_")) continue;
  const category = folder.replace(/^Arch_/, "").replace(/-/g, " ");
  register({ ...awsIconName(filename), provider: "AWS", category, url });
}

// gcp/<Product>.svg
for (const { file, url } of filesOf("gcp")) {
  const name = gcpIconName(file.replace(/\.svg$/, ""));
  register({ ...name, provider: "GCP", category: "Geral", url });
}

// Google only redraws its core products; the rest keep the older style.
// Registered after the core set, so a product in both keeps its new icon.
for (const { file, url } of filesOf("gcp-legacy")) {
  const name = gcpLegacyIconName(file.replace(/\.svg$/, ""));
  register({ ...name, provider: "GCP", category: "Mais produtos", url });
}

// azure/<category>/<icon>.svg
for (const { file, url } of filesOf("azure")) {
  const [folder, filename] = file.split("/");
  const category = folder
    .replace(/-/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
  register({ ...azureIconName(filename), provider: "Azure", category, url });
}

for (const icon of TECH_ICONS) register({ ...icon, provider: "Tech" });

// tech/<slug>.svg, for the logos listed in FILE_LOGOS
for (const { file, url } of filesOf("tech")) {
  const slug = file.replace(/\.svg$/, "");
  const logo = FILE_LOGOS[slug];
  if (!logo) continue;
  const { label, category, dark } = logo;
  const darkUrl = dark ? publicUrl("tech", `${slug}-dark.svg`) : undefined;
  register({ slug, label, category, provider: "Tech", url, darkUrl });
}

export const iconRegistry = registry;
export const getIconList = () =>
  Object.values(registry).sort((a, b) => a.label.localeCompare(b.label));

export const isKnownIcon = (icon: string) =>
  Boolean(registry[icon] || genericIconById[icon]);

export const iconUrl = (icon: CloudIcon, theme: Theme) =>
  (theme === "dark" && icon.darkUrl) || icon.url;
