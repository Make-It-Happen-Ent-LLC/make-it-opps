import type { getNeonDb } from "../db/neon";
import { incrementNeonRateLimit } from "./neon-rate-limit.ts";

export async function enforceNeonPublicRateLimit(
  db: ReturnType<typeof getNeonDb>,
  request: Request,
  namespace: string,
  options: { limit: number; windowMs: number },
): Promise<Response | null> {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt || salt.length < 32) throw new Error("Public rate limiter is not configured.");
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("cf-connecting-ip")
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "unknown";
  const ua = request.headers.get("user-agent") ?? "unknown";
  const bytes = new TextEncoder().encode(salt + ":" + ip + ":" + ua);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const fingerprint = Array.from(new Uint8Array(digest)).slice(0, 16).map(
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
  const windowId = Math.floor(Date.now() / options.windowMs);
  const count = await incrementNeonRateLimit(db, namespace + ":" + fingerprint + ":" + windowId,
    new Date(windowId * options.windowMs).toISOString());
  if (count <= options.limit) return null;
  const retrySeconds = Math.max(1, Math.ceil(((windowId + 1) * options.windowMs - Date.now()) / 1000));
  return Response.json(
    { error: "Too many requests. Wait a few minutes and try again." },
    { status: 429, headers: { "retry-after": String(retrySeconds), "cache-control": "no-store" } },
  );
}
