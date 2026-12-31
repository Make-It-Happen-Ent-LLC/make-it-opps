// Booking inquiry leads -> render.leads in the DJ YS Neon backend, via the
// Data API anonymous role (RLS: anon may insert stage='new' only, no
// read-back). Destination is the DJ YS product DB on the same branch as the
// deployment (preview branch in preview, production branch after promotion)
// — never a factory table. Fails closed (503 at the route) when the Data
// API env is missing or points at a different branch than Neon Auth.
import { createHash } from "node:crypto";
import { z } from "zod";
import { anonymousToken, dataApiConfig, dataApiRequest } from "./data-api.ts";

export const leadInput = z.strictObject({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  eventType: z.enum(["wedding", "corporate", "live", "other"]),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  venue: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
  sourcePage: z.string().regex(/^\/(?!\/)[a-z0-9\-/]*$/).max(120).optional().default("/booking"),
  // Honeypot: real visitors never fill this; bots do.
  company: z.string().max(200).optional().default(""),
});
export type LeadInput = z.infer<typeof leadInput>;

export function leadRow(input: LeadInput, tenantId: string, projectId: string) {
  const [first, ...rest] = input.name.split(/\s+/);
  // Idempotency: same person+event resubmitted (double click / retry)
  // collides on leads_submission_key_unique instead of duplicating.
  const submissionKey = "web:" + createHash("sha256")
    .update([input.email, input.eventType, input.eventDate ?? "", input.venue.toLowerCase()].join("|"))
    .digest("hex").slice(0, 32);
  return {
    tenant_id: tenantId,
    project_id: projectId,
    first_name: first,
    last_name: rest.join(" "),
    email: input.email,
    phone: input.phone || null,
    event_type: input.eventType,
    event_date: input.eventDate || null,
    venue: input.venue || null,
    message: input.message || null,
    source: "website",
    source_page: input.sourcePage,
    submission_key: submissionKey,
    stage: "new",
  };
}

export type LeadResult =
  | { ok: true; duplicate: boolean }
  | { ok: false; status: number; error: string };

export async function submitLead(input: LeadInput, fetchFn: typeof fetch = fetch): Promise<LeadResult> {
  if (input.company) return { ok: true, duplicate: false }; // honeypot: drop silently
  const cfg = dataApiConfig();
  if (!cfg.ok) return { ok: false, status: 503, error: `Booking is not wired on this deployment: ${cfg.reason}` };
  const tenantId = process.env.DJYS_TENANT_ID;
  if (!tenantId) return { ok: false, status: 503, error: "Booking is not wired on this deployment: DJYS_TENANT_ID not set" };
  const projectSlug = process.env.DJYS_PROJECT_SLUG ?? "dj-ys-site";
  try {
    const jwt = await anonymousToken(cfg, fetchFn);
    // Anon RLS can read active projects; resolve this deployment's project
    // row instead of hardcoding a UUID per branch.
    const proj = await dataApiRequest(cfg, jwt,
      `projects?select=id,tenant_id&slug=eq.${encodeURIComponent(projectSlug)}&tenant_id=eq.${encodeURIComponent(tenantId)}&limit=1`,
      {}, fetchFn);
    const row = Array.isArray(proj.body) ? (proj.body[0] as { id?: string } | undefined) : undefined;
    if (proj.status !== 200 || !row?.id)
      return { ok: false, status: 503, error: "Booking project not found in DJ YS backend for this branch" };
    const ins = await dataApiRequest(cfg, jwt, "leads",
      { method: "POST", body: leadRow(input, tenantId, row.id), prefer: "return=minimal" }, fetchFn);
    if (ins.status === 201) return { ok: true, duplicate: false };
    // Unique submission_key collision = same inquiry already recorded.
    const code = (ins.body as { code?: string } | null)?.code;
    if (ins.status === 409 || code === "23505") return { ok: true, duplicate: true };
    return { ok: false, status: 502, error: `Lead insert failed (${ins.status})` };
  } catch (e) {
    return { ok: false, status: 502, error: e instanceof Error ? e.message : "Lead submit failed" };
  }
}
