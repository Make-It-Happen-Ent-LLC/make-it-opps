// Staff-gated wiring health: booleans/counts only, never env values.
// Proves on this deployment's branch: staff allowlist configured, Neon Auth
// configured, Data API configured + branch-consistent + anon-readable.
import { dataApiHealth } from "../../../lib/data-api";
import { parseStaffIds, staffId } from "../../../lib/staff";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production" && !(await staffId()))
    return Response.json({ ok: false, error: "Staff session required" }, { status: 401 });
  const dataApi = await dataApiHealth();
  return Response.json({
    ok: dataApi.ok,
    staffAllowlistConfigured: parseStaffIds(process.env.DJYS_STAFF_IDS).length > 0,
    staffEmailConfigured: !!process.env.DJYS_STAFF_EMAIL,
    neonAuthConfigured: !!process.env.NEON_AUTH_BASE_URL,
    databaseConfigured: !!process.env.DATABASE_AUTHENTICATED_URL,
    dataApi,
  });
}
