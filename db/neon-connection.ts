type NeonEnvironment = Record<string, string | undefined>;

const PREVIEW_PROJECT = "square-grass-68527369";
const PRODUCTION_ENDPOINT = "ep-divine-cherry-bcgrpxut";
const endpoint = (host: string) => host.split(".")[0]?.replace(/-pooler$/, "");

export function resolveNeonConnectionString(env: NeonEnvironment = process.env): string | undefined {
  if (env.VERCEL_ENV !== "preview") return env.DATABASE_URL?.trim() || undefined;
  const url = env.DJYS_PREVIEW_DATABASE_URL?.trim();
  const expectedHost = env.DJYS_PREVIEW_PGHOST?.trim().toLowerCase();
  if (!url || !expectedHost || env.DJYS_PREVIEW_NEON_PROJECT_ID?.trim() !== PREVIEW_PROJECT) {
    throw new Error("Preview database configuration is missing or is not the approved Neon project");
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("Preview database host could not be verified");
  }
  if (!["postgres:", "postgresql:"].includes(parsed.protocol)
    || (parsed.port && parsed.port !== "5432")
    || !parsed.hostname.endsWith(".neon.tech")
    || !parsed.hostname.startsWith("ep-")
    || endpoint(parsed.hostname) !== endpoint(expectedHost)
    || parsed.hostname.split(".").slice(1).join(".") !== expectedHost.split(".").slice(1).join(".")
    || endpoint(parsed.hostname) === PRODUCTION_ENDPOINT) {
    throw new Error("Preview database host could not be verified");
  }
  return url;
}
