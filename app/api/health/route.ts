// Staff-gated wiring health: booleans/counts only, never env values.
// Proves on this deployment's branch: staff allowlist configured, Neon Auth
// configured, direct-PG leads wiring (render_leads -> SET ROLE anonymous ->
// published-spec count under RLS). Data API is reported but no longer
// gates `ok`: it does not support PG19 yet, so leads run direct-PG
// (lib/leads-db.ts) and the Data API path is retained only as fallback.
import { dataApiHealth } from "../../../lib/data-api";
import { leadsDbHealth } from "../../../lib/leads-db";
import { parseStaffIds, staffId } from "../../../lib/staff";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production" && !(await staffId()))
    return Response.json({ ok: false, error: "Staff session required" }, { status: 401 });
  const [leadsDb, dataApi] = await Promise.all([leadsDbHealth(), dataApiHealth()]);
  return Response.json({
    ok: leadsDb.ok,
    staffAllowlistConfigured: parseStaffIds(process.env.DJYS_STAFF_IDS).length > 0,
    staffEmailConfigured: !!process.env.DJYS_STAFF_EMAIL,
    neonAuthConfigured: !!process.env.NEON_AUTH_BASE_URL,
    databaseConfigured: !!process.env.DATABASE_AUTHENTICATED_URL,
    leadsDb,
    dataApi,
  });
}
