/** Preview uses the isolated Neon Marketplace binding as an inseparable pair. */
export function resolveNeonRuntimeEnv(env: NodeJS.ProcessEnv = process.env) {
  if (env.VERCEL_ENV === "preview") {
    const databaseUrl = env.DJYS_PREVIEW_DATABASE_URL?.trim() ?? "";
    const authBaseUrl = env.DJYS_PREVIEW_NEON_AUTH_BASE_URL?.trim() ?? "";
    return databaseUrl && authBaseUrl ? { databaseUrl, authBaseUrl } : { databaseUrl: "", authBaseUrl: "" };
  }
  return {
    databaseUrl: env.DATABASE_URL?.trim() ?? "",
    authBaseUrl: env.NEON_AUTH_BASE_URL?.trim() ?? "",
  };
}
