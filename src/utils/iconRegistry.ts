const awsModules = import.meta.glob("../assets/aws/**/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});
const gcpModules = import.meta.glob("../assets/gcp/**/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

export type CloudIcon = {
  id: string;
  provider: "AWS" | "GCP";
  category: string;
  url: string;
};

const registry: Record<string, CloudIcon> = {};

for (const path in awsModules) {
  if (
    path.includes("Resource-Icons") ||
    path.includes("Category-Icons") ||
    path.includes("Architecture-Group-Icons")
  ) {
    continue;
  }

  const url = awsModules[path] as string;
  const filename = path.split("/").pop() || "";

  let category = "Outros";
  const categoryMatch = path.match(/Arch_([a-zA-Z0-9-]+)/i);
  if (categoryMatch && categoryMatch[1]) {
    category = categoryMatch[1].replace(/-/g, " ");
  }

  const cleanName = filename
    .replace(/^(Arch|Res|Category)_/i, "")
    .replace(/_(16|32|48|64)(_Light|_Dark)?\.svg$/i, "")
    .replace(/\.svg$/i, "")
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/Amazon Simple Storage Service/i, "Amazon S3")
    .replace(/Amazon Elastic Compute Cloud/i, "Amazon EC2")
    .replace(/Amazon Kubernetes Service/i, "Amazon EKS")
    .replace(/Amazon Relational Database Service/i, "Amazon RDS")
    .trim();

  registry[cleanName] = { id: cleanName, provider: "AWS", category, url };
}

for (const path in gcpModules) {
  const url = gcpModules[path] as string;
  const filename = path.split("/").pop() || "";

  const cleanName = filename
    .replace(/-512-color\.svg$/i, "")
    .replace(/\.svg$/i, "")
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const parts = path.split("/");
  const gcpCategory = parts.length > 3 ? parts[parts.length - 3] : "Geral";

  registry[cleanName] = {
    id: cleanName,
    provider: "GCP",
    category: gcpCategory,
    url,
  };
}

export const iconRegistry = registry;
export const getIconList = () =>
  Object.values(registry).sort((a, b) => a.id.localeCompare(b.id));
