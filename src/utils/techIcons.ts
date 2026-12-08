import * as si from "simple-icons";

type SimpleIcon = { title: string; hex: string; path: string };

export type TechIcon = {
  slug: string;
  label: string;
  category: string;
  url: string;
  // Only for logos too dark to see on the dark canvas.
  darkUrl?: string;
};

// Curated logos, written in code by an Eraser-style slug. Only the icons
// named here end up in the bundle: the whole package is several megabytes.
const CURATED: [slug: string, icon: SimpleIcon, category: string][] = [
  ["docker", si.siDocker, "Containers"],
  ["kubernetes", si.siKubernetes, "Containers"],
  ["helm", si.siHelm, "Containers"],
  ["podman", si.siPodman, "Containers"],
  ["terraform", si.siTerraform, "Infrastructure"],
  ["ansible", si.siAnsible, "Infrastructure"],
  ["pulumi", si.siPulumi, "Infrastructure"],
  ["vagrant", si.siVagrant, "Infrastructure"],
  ["vault", si.siVault, "Infrastructure"],
  ["consul", si.siConsul, "Infrastructure"],
  ["minio", si.siMinio, "Infrastructure"],
  ["ceph", si.siCeph, "Infrastructure"],
  ["nginx", si.siNginx, "Networking"],
  ["apache", si.siApache, "Networking"],
  ["traefik", si.siTraefikproxy, "Networking"],
  ["caddy", si.siCaddy, "Networking"],
  ["envoy", si.siEnvoyproxy, "Networking"],
  ["haproxy", si.siHaproxy, "Networking"],
  ["kong", si.siKong, "Networking"],
  ["cloudflare", si.siCloudflare, "Networking"],
  ["fastly", si.siFastly, "Networking"],
  ["akamai", si.siAkamai, "Networking"],
  ["vercel", si.siVercel, "Hosting"],
  ["netlify", si.siNetlify, "Hosting"],
  ["digitalocean", si.siDigitalocean, "Hosting"],
  ["supabase", si.siSupabase, "Hosting"],
  ["firebase", si.siFirebase, "Hosting"],
  ["postgresql", si.siPostgresql, "Databases"],
  ["mysql", si.siMysql, "Databases"],
  ["mariadb", si.siMariadb, "Databases"],
  ["mongodb", si.siMongodb, "Databases"],
  ["redis", si.siRedis, "Databases"],
  ["sqlite", si.siSqlite, "Databases"],
  ["cassandra", si.siApachecassandra, "Databases"],
  ["elasticsearch", si.siElasticsearch, "Databases"],
  ["opensearch", si.siOpensearch, "Databases"],
  ["neo4j", si.siNeo4j, "Databases"],
  ["couchbase", si.siCouchbase, "Databases"],
  ["clickhouse", si.siClickhouse, "Databases"],
  ["cockroachdb", si.siCockroachlabs, "Databases"],
  ["snowflake", si.siSnowflake, "Databases"],
  ["influxdb", si.siInfluxdb, "Databases"],
  ["timescale", si.siTimescale, "Databases"],
  ["duckdb", si.siDuckdb, "Databases"],
  ["prisma", si.siPrisma, "Databases"],
  ["kafka", si.siApachekafka, "Messaging & Data"],
  ["rabbitmq", si.siRabbitmq, "Messaging & Data"],
  ["nats", si.siNatsdotio, "Messaging & Data"],
  ["pulsar", si.siApachepulsar, "Messaging & Data"],
  ["airflow", si.siApacheairflow, "Messaging & Data"],
  ["spark", si.siApachespark, "Messaging & Data"],
  ["flink", si.siApacheflink, "Messaging & Data"],
  ["hadoop", si.siApachehadoop, "Messaging & Data"],
  ["databricks", si.siDatabricks, "Messaging & Data"],
  ["graphql", si.siGraphql, "APIs"],
  ["trpc", si.siTrpc, "APIs"],
  ["socketio", si.siSocketdotio, "APIs"],
  ["openapi", si.siOpenapiinitiative, "APIs"],
  ["swagger", si.siSwagger, "APIs"],
  ["postman", si.siPostman, "APIs"],
  ["react", si.siReact, "Frontend"],
  ["nextjs", si.siNextdotjs, "Frontend"],
  ["vue", si.siVuedotjs, "Frontend"],
  ["nuxt", si.siNuxt, "Frontend"],
  ["angular", si.siAngular, "Frontend"],
  ["svelte", si.siSvelte, "Frontend"],
  ["astro", si.siAstro, "Frontend"],
  ["remix", si.siRemix, "Frontend"],
  ["vite", si.siVite, "Frontend"],
  ["tailwindcss", si.siTailwindcss, "Frontend"],
  ["nodejs", si.siNodedotjs, "Languages"],
  ["deno", si.siDeno, "Languages"],
  ["bun", si.siBun, "Languages"],
  ["python", si.siPython, "Languages"],
  ["django", si.siDjango, "Languages"],
  ["flask", si.siFlask, "Languages"],
  ["fastapi", si.siFastapi, "Languages"],
  ["go", si.siGo, "Languages"],
  ["rust", si.siRust, "Languages"],
  ["java", si.siOpenjdk, "Languages"],
  ["spring", si.siSpring, "Languages"],
  ["springboot", si.siSpringboot, "Languages"],
  ["kotlin", si.siKotlin, "Languages"],
  ["dotnet", si.siDotnet, "Languages"],
  ["php", si.siPhp, "Languages"],
  ["laravel", si.siLaravel, "Languages"],
  ["ruby", si.siRuby, "Languages"],
  ["rails", si.siRubyonrails, "Languages"],
  ["elixir", si.siElixir, "Languages"],
  ["github", si.siGithub, "DevOps"],
  ["gitlab", si.siGitlab, "DevOps"],
  ["bitbucket", si.siBitbucket, "DevOps"],
  ["git", si.siGit, "DevOps"],
  ["github-actions", si.siGithubactions, "DevOps"],
  ["jenkins", si.siJenkins, "DevOps"],
  ["circleci", si.siCircleci, "DevOps"],
  ["argo", si.siArgo, "DevOps"],
  ["sonarqube", si.siSonarqubeserver, "DevOps"],
  ["prometheus", si.siPrometheus, "Observability"],
  ["grafana", si.siGrafana, "Observability"],
  ["datadog", si.siDatadog, "Observability"],
  ["newrelic", si.siNewrelic, "Observability"],
  ["sentry", si.siSentry, "Observability"],
  ["opentelemetry", si.siOpentelemetry, "Observability"],
  ["jaeger", si.siJaeger, "Observability"],
  ["elastic", si.siElastic, "Observability"],
  ["kibana", si.siKibana, "Observability"],
  ["logstash", si.siLogstash, "Observability"],
  ["splunk", si.siSplunk, "Observability"],
  ["pagerduty", si.siPagerduty, "Observability"],
  ["hashicorp", si.siHashicorp, "Security"],
  ["keycloak", si.siKeycloak, "Security"],
  ["auth0", si.siAuth0, "Security"],
  ["okta", si.siOkta, "Security"],
  ["letsencrypt", si.siLetsencrypt, "Security"],
  ["anthropic", si.siAnthropic, "AI"],
  ["huggingface", si.siHuggingface, "AI"],
  ["langchain", si.siLangchain, "AI"],
  ["ollama", si.siOllama, "AI"],
  ["pytorch", si.siPytorch, "AI"],
  ["tensorflow", si.siTensorflow, "AI"],
  ["stripe", si.siStripe, "SaaS"],
  ["discord", si.siDiscord, "SaaS"],
  ["linux", si.siLinux, "Operating Systems"],
  ["ubuntu", si.siUbuntu, "Operating Systems"],
  ["debian", si.siDebian, "Operating Systems"],
  ["apple", si.siApple, "Operating Systems"],
  ["android", si.siAndroid, "Operating Systems"],
  ["ios", si.siIos, "Operating Systems"],
];

// Near-black logos (GitHub, Next.js...) vanish on the dark canvas, so
// they get a light variant for it.
export function isNearBlack(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.25;
}

const toUrl = (path: string, color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${color}" d="${path}"/></svg>`,
  )}`;

export const TECH_ICONS: TechIcon[] = CURATED.map(([slug, icon, category]) => ({
  slug,
  label: icon.title,
  category,
  url: toUrl(icon.path, `#${icon.hex}`),
  darkUrl: isNearBlack(icon.hex) ? toUrl(icon.path, "#E5E7EB") : undefined,
}));

// Brands that asked Simple Icons to remove their logos. These come from
// devicon (MIT, see public/icons/tech) as files named by slug; `dark`
// marks a <slug>-dark.svg variant for the dark canvas.
export const FILE_LOGOS: Record<
  string,
  { label: string; category: string; dark?: boolean }
> = {
  // Its wordmark is white in devicon, so the light-theme file darkens it.
  grpc: { label: "gRPC", category: "APIs", dark: true },
  heroku: { label: "Heroku", category: "Hosting" },
  slack: { label: "Slack", category: "SaaS" },
  twilio: { label: "Twilio", category: "SaaS" },
};
