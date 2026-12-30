// Public media lives in Cloudflare R2 bucket dj-ys-public-media (r2.dev).
// Specs keep stable /media-files/<key> references; resolve at render time to
// the sha256-versioned R2 URL from media-registry.json (immutable cache).
// Local fallback: DJYS_MEDIA_SOURCE=local serves /media-files/* streaming
// from ../source/public (labeled in dashboard + data-media-source attr).
import mediaRegistry from "./media-registry.json" with { type: "json" };

export const R2_PUBLIC_BASE_URL =
  process.env.NEXT_PUBLIC_R2_PUBLIC_BASE_URL ??
  "https://pub-41f81be1cb1f45d683e0cf852c0ff228.r2.dev";
export const mediaSource: "r2" | "local-fallback" =
  process.env.DJYS_MEDIA_SOURCE === "local" ? "local-fallback" : "r2";

type Entry = { serveUrl?: string; r2Url?: string | null };
const byServeUrl = new Map<string, string>();
for (const e of mediaRegistry as Entry[]) {
  if (e.serveUrl && e.r2Url) byServeUrl.set(e.serveUrl, e.r2Url);
}
export const r2MediaCount = byServeUrl.size;

export function resolveMediaUrl(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  if (mediaSource === "local-fallback") return src;
  return byServeUrl.get(src) ?? src; // unknown/local-only stays local
}
