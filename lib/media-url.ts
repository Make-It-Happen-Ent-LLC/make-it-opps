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

// Published specs retain their original keys. Prefer those as soon as the
// upload is registered, without changing the published document.
const alternatives = new Map([
  ["weddings/owner/dancefloor-disco-1600.webp", "redesign/wedding-dance-floor-1600.webp"],
  ["weddings/owner/first-dance-dip-1600.webp", "redesign/wedding-first-dance-1600.webp"],
  ["arena-jersey-proof.webp", "selected/arena-jersey-20.jpeg"],
  ["upgrade/booth-plate.webp", "redesign/live-booth-1600.webp"],
  ["review/djys/weddings/ceremony.jpg", "selected/wedding-ceremony-poster.jpg"],
  ["dj-ys-live-smile.webp", "dj-ys-live-smile.jpeg"],
  ["dj-ys-wild-on-ice.webp", "dj-ys-wild-on-ice.jpeg"],
].map(([key, alt]) => [`/media-files/media/${key}`, `/media-files/media/${alt}`]));

export function resolveMediaUrl(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  if (mediaSource === "local-fallback") return src;
  return byServeUrl.get(src) ?? byServeUrl.get(alternatives.get(src) ?? "") ?? src;
}
