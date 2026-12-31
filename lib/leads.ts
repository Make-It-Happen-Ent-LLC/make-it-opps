// Booking inquiry leads -> render.leads in the DJ YS Neon backend.
// Primary path (option 3, 2026-12-31): direct Postgres as the insert-only
// `render_leads` login with SET LOCAL ROLE anonymous (lib/leads-db.ts) —
// the Data API does not support PG19 yet, and DJ YS Official is PG19.
// Fallback path: Data API anonymous role, retained for if/when Neon ships
// Data API on PG19 and it is provisioned on the branch; it is used only
// when DJYS_LEADS_DATABASE_URL is unset. Either way RLS allows anon insert
// of stage='new' only, no read-back. Destination is the DJ YS product DB
// on the same branch as the deployment (preview branch in preview,
// production branch after promotion) — never a factory table. Fails
// closed (503 at the route) when env is missing, over-privileged, or
// points at a different branch than Neon Auth.
import { createHash } from "node:crypto";
import { z } from "zod";
import { anonymousToken, dataApiConfig, dataApiRequest } from "./data-api.ts";
import { leadsDbConfig, leadsTx, type LeadTx } from "./leads-db.ts";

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

/** Direct-PG insert. Fixed column list from leadRow (never request keys);
 *  stage/owner/value/promo are not settable by the caller — RLS
 *  leads_anon_insert enforces the same shape in the DB. Plain INSERT (no
 *  ON CONFLICT / RETURNING: anon has no SELECT on leads); the partial
 *  unique index on (tenant_id, submission_key) makes resubmits collide
 *  with 23505, mapped to duplicate. */
export async function submitLeadDirect(
  input: LeadInput,
  tenantId: string,
  projectSlug: string,
  tx: LeadTx,
): Promise<LeadResult> {
  try {
    return await tx(async (q) => {
      // Anon RLS can read active projects; resolve this deployment's
      // project row instead of hardcoding a UUID per branch.
      const proj = await q(
        "select id from render.projects where slug = $1 and tenant_id = $2::uuid and status = 'active' limit 1",
        [projectSlug, tenantId],
      );
      const projectId = proj.rows[0]?.id as string | undefined;
      if (!projectId)
        return { ok: false, status: 503, error: "Booking project not found in DJ YS backend for this branch" } as LeadResult;
      const r = leadRow(input, tenantId, projectId);
      await q(
        `insert into render.leads
           (tenant_id, project_id, first_name, last_name, email, phone,
            event_type, event_date, venue, message, source, source_page,
            submission_key, stage)
         values ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8::date, $9,
                 $10, $11, $12, $13, 'new')`,
        [r.tenant_id, r.project_id, r.first_name, r.last_name, r.email,
         r.phone, r.event_type, r.event_date, r.venue, r.message, r.source,
         r.source_page, r.submission_key],
      );
      return { ok: true, duplicate: false } as LeadResult;
    });
  } catch (e) {
    // Unique submission_key collision = same inquiry already recorded.
    if ((e as { code?: string } | null)?.code === "23505")
      return { ok: true, duplicate: true };
    // Never echo DB errors (may carry row/connection detail) to the public.
    return { ok: false, status: 502, error: "Lead insert failed" };
  }
}

export async function submitLead(
  input: LeadInput,
  fetchFn: typeof fetch = fetch,
  opts: { tx?: LeadTx } = {},
): Promise<LeadResult> {
  if (input.company) return { ok: true, duplicate: false }; // honeypot: drop silently
  const tenantId = process.env.DJYS_TENANT_ID;
  const projectSlug = process.env.DJYS_PROJECT_SLUG ?? "dj-ys-site";
  const direct = leadsDbConfig();
  if (direct.ok) {
    if (!tenantId) return { ok: false, status: 503, error: "Booking is not wired on this deployment: DJYS_TENANT_ID not set" };
    return submitLeadDirect(input, tenantId, projectSlug, opts.tx ?? leadsTx(direct.url));
  }
  // Direct env present but invalid/stale/over-privileged: fail closed.
  // Falling through to the Data API would mask a miswired branch.
  if (direct.configured)
    return { ok: false, status: 503, error: `Booking is not wired on this deployment: ${direct.reason}` };
  const cfg = dataApiConfig();
  if (!cfg.ok) return { ok: false, status: 503, error: `Booking is not wired on this deployment: ${cfg.reason}` };
  if (!tenantId) return { ok: false, status: 503, error: "Booking is not wired on this deployment: DJYS_TENANT_ID not set" };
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
