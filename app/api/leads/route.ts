// Public booking inquiry endpoint. Validates, rate-limits per IP, caps
// body size, and inserts into render.leads as anonymous (direct PG via
// render_leads, Data API fallback — lib/leads.ts). No customer data is
// logged; responses never echo the submission.
import { leadInput, submitLead } from "../../../lib/leads";

export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

export function rateLimited(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 10000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip))
    return Response.json({ ok: false, error: "Too many inquiries. Please wait a few minutes." }, { status: 429 });
  // Form payload is a few hundred bytes; anything large is not a lead.
  if (Number(request.headers.get("content-length") ?? 0) > 16_384)
    return Response.json({ ok: false, error: "Request too large" }, { status: 413 });
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }
  const parsed = leadInput.safeParse(raw);
  if (!parsed.success)
    return Response.json({ ok: false, error: "Please check the form fields and try again." }, { status: 400 });
  const result = await submitLead(parsed.data);
  if (!result.ok) return Response.json({ ok: false, error: result.error }, { status: result.status });
  return Response.json({ ok: true, duplicate: result.duplicate }, { status: 201 });
}
