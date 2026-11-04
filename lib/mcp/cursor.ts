import { McpToolError } from "./types";

export type PageCursor = { sort: string; id: number };

export function encodePageCursor(cursor: PageCursor): string {
  const bytes = new TextEncoder().encode(JSON.stringify(cursor));
  const base64 = btoa(String.fromCharCode(...bytes));
  return base64.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function decodePageCursor(value: string | undefined): PageCursor | null {
  if (!value) return null;
  if (!/^[A-Za-z0-9_-]{4,256}$/.test(value)) {
    throw new McpToolError("INVALID_CURSOR", "Pagination cursor is invalid.");
  }
  try {
    const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
    const padded = `${base64}${"=".repeat((4 - (base64.length % 4)) % 4)}`;
    const binary = atob(padded);
    const decoded = new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
    const parsed = JSON.parse(decoded) as Partial<PageCursor>;
    if (
      typeof parsed.sort !== "string" ||
      parsed.sort.length < 1 ||
      parsed.sort.length > 64 ||
      !Number.isInteger(parsed.id) ||
      (parsed.id ?? 0) <= 0
    ) {
      throw new Error("Invalid cursor payload.");
    }
    return { sort: parsed.sort, id: parsed.id as number };
  } catch {
    throw new McpToolError("INVALID_CURSOR", "Pagination cursor is invalid.");
  }
}

