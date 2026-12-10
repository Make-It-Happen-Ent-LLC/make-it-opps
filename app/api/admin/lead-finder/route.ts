import { requireAdminApi } from "@/lib/admin-auth";
import { hasStaffCapability } from "@/lib/authorization";
import { leadSearchSchema, searchPublicBusinesses } from "@/lib/firecrawl-leads";
import { getNeonDb } from "@/db/neon";
import { incrementNeonRateLimit } from "@/lib/neon-rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const actor = await requireAdminApi();
  if (actor instanceof Response) return actor;
  if (!hasStaffCapability(actor.role, "snapshot.sales")) {
    return Response.json({ error: "Sales access is required." }, { status: 403 });
  }
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const input = leadSearchSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Enter an event type and location, without email addresses or URLs." }, { status: 400 });
  if (!process.env.FIRECRAWL_API_KEY?.trim()) return Response.json({ error: "Firecrawl is not configured." }, { status: 503 });
  try {
    const windowMs = 60 * 60 * 1000;
    const windowId = Math.floor(Date.now() / windowMs);
    const count = await incrementNeonRateLimit(getNeonDb(), `lead-finder:${actor.providerSubject}:${windowId}`, new Date(windowId * windowMs).toISOString());
    if (count > 30) return Response.json({ error: "Lead finder search limit reached. Try again later." }, { status: 429 });
    const results = await searchPublicBusinesses(input.data.query);
    return Response.json({ results }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Lead finder is temporarily unavailable." }, { status: 503 });
  }
}
