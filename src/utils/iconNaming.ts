export type IconName = { label: string; slug: string };

// Official names that everyone writes by their acronym.
const AWS_ACRONYMS: [RegExp, string][] = [
  [/Simple Storage Service/, "S3"],
  [/Simple Queue Service/, "SQS"],
  [/Simple Notification Service/, "SNS"],
  [/Simple Email Service/, "SES"],
  [/Elastic Kubernetes Service/, "EKS"],
  [/Elastic Container Service/, "ECS"],
  [/Elastic Container Registry/, "ECR"],
  [/Elastic Block Store/, "EBS"],
  [/Virtual Private Cloud/, "VPC"],
  [/Identity and Access Management/, "IAM"],
  [/Key Management Service/, "KMS"],
];

export const toKebab = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// "Amazon API Gateway" -> "API Gateway", for places that already show the
// provider, like the sidebar's AWS tab.
export const withoutVendorPrefix = (label: string) =>
  label.replace(/^(Amazon|AWS|Azure) /, "");

// "Arch_Amazon-Simple-Storage-Service_64.svg" -> Amazon S3 / aws-s3
export function awsIconName(filename: string): IconName {
  const words = filename
    .replace(/^Arch_/, "")
    .replace(/(_Light)?_64\.svg$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  const label = AWS_ACRONYMS.reduce(
    (name, [pattern, acronym]) => name.replace(pattern, acronym),
    words,
  );
  return { label, slug: `aws-${toKebab(withoutVendorPrefix(label))}` };
}

// "10021-icon-service-Virtual-Machine.svg" -> Virtual Machine / azure-virtual-machine
export function azureIconName(filename: string): IconName {
  const label = filename
    .replace(/^\d+-icon-service-/, "")
    .replace(/\.svg$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return { label, slug: `azure-${toKebab(withoutVendorPrefix(label))}` };
}

// Words the legacy GCP folder names spell in lower case.
const GCP_WORDS: Record<string, string> = {
  ai: "AI",
  api: "API",
  apis: "APIs",
  automl: "AutoML",
  beyondcorp: "BeyondCorp",
  bigquery: "BigQuery",
  cdn: "CDN",
  cx: "CX",
  dns: "DNS",
  ekm: "EKM",
  gce: "GCE",
  gke: "GKE",
  gpu: "GPU",
  hsm: "HSM",
  ids: "IDS",
  ip: "IP",
  iot: "IoT",
  nat: "NAT",
  nlp: "NLP",
  os: "OS",
  powershell: "PowerShell",
  pubsub: "Pub/Sub",
  qna: "QnA",
  ssd: "SSD",
  tensorflow: "TensorFlow",
  tpu: "TPU",
  vertexai: "Vertex AI",
  vmware: "VMware",
  vpn: "VPN",
};

const capitalize = (word: string) =>
  GCP_WORDS[word] ?? word.charAt(0).toUpperCase() + word.slice(1);

// "cloud_functions" -> Cloud Functions / gcp-cloud-functions
export function gcpLegacyIconName(folder: string): IconName {
  const label = folder
    .split("_")
    .filter((word) => word !== "-")
    .map((word) => word.split("-").map(capitalize).join("-"))
    .join(" ");
  return { label, slug: `gcp-${toKebab(folder)}` };
}

// GCP icons live in one folder per product, named after it: "Cloud Run".
export function gcpIconName(productFolder: string): IconName {
  return { label: productFolder, slug: `gcp-${toKebab(productFolder)}` };
}
