import { createReadStream, promises as fs } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
// Local-only streaming from the read-only source public/ tree (no 198M copy).
const TYPES: Record<string, string> = { ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".ico": "image/x-icon", ".woff2": "font/woff2" };
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const root = path.resolve(process.cwd(), "../source/public");
  const file = path.resolve(root, ...parts.map(decodeURIComponent));
  if (!file.startsWith(root + path.sep)) return new Response("forbidden", { status: 403 });
  try {
    const stat = await fs.stat(file);
    if (!stat.isFile()) return new Response("not found", { status: 404 });
    const stream = Readable.toWeb(createReadStream(file)) as ReadableStream;
    return new Response(stream, { headers: { "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream", "content-length": String(stat.size), "cache-control": "private, max-age=3600" } });
  } catch { return new Response("not found", { status: 404 }); }
}
