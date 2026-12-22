import { resolveNeonRuntimeEnv } from "../neon-runtime-env.ts";
import { createNeonAuth, type NeonAuth } from "@neon/auth/next/server";

let cached: NeonAuth | null = null;

/** True only when both Neon Auth settings are present and the cookie secret is long enough. */
export function neonAuthConfigured(): boolean {
  const baseUrl = resolveNeonRuntimeEnv().authBaseUrl;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET?.trim() ?? "";
  return Boolean(baseUrl) && secret.length >= 32;
}

/**
 * Lazy Neon Auth server instance.
 * `createNeonAuth()` validates the cookie secret at construction time, so this
 * must not run at module load during a secret-free production build.
 */
export function getNeonAuth(): NeonAuth {
  if (!neonAuthConfigured()) {
    throw new Error("Neon Auth is not configured.");
  }
  if (!cached) {
    cached = createNeonAuth({
      baseUrl: resolveNeonRuntimeEnv().authBaseUrl,
      cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET!.trim() },
      logLevel: "silent",
    });
  }
  return cached;
}
