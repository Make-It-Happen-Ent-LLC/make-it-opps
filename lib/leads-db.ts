// Direct-Postgres booking leads (option 3, 2026-12-31): the Neon Data API
// does not support Postgres 19 yet (documented; provision POST 500s), and
// DJ YS Official is PG19 — so leads insert over direct PG instead of anon
// REST, with the exact same RLS shape the Data API path relied on.
//
// Least privilege by construction, not by convention:
// - Dedicated login role `render_leads`, member of `anonymous` ONLY
//   (docs/NEON-0007-LEADS-DIRECT-PG.sql). It is not render_app (editor) and
//   not the owner (RLS bypass). Config rejects any other username, so a
//   pasted DATABASE_AUTHENTICATED_URL / DATABASE_URL fails closed.
// - Every transaction does SET LOCAL ROLE anonymous, so the live RLS
//   policies apply verbatim: leads_anon_insert (stage='new', no owner /
//   estimated value / promo), projects_public_read (active only), grants
//   insert-only on render.leads, no read/update/delete of leads at all.
// - Parameterized SQL only; column list is fixed in code (leadRow), never
//   derived from request keys. No RETURNING (anon has no SELECT on leads).
// - Branch consistency: the connection host must share the Neon endpoint
//   prefix with NEON_AUTH_BASE_URL, same stale-env guard as lib/data-api.ts,
//   so a stale branch URL cannot silently write leads to the wrong DB.
//
// Env (branch-scoped on dj-ys-official, preview gitBranch first):
//   DJYS_LEADS_DATABASE_URL  postgres://render_leads:…@ep-<branch>…/neondb
//   DJYS_TENANT_ID, DJYS_PROJECT_SLUG, NEON_AUTH_BASE_URL (anchor, existing)
import { Pool } from "@neondatabase/serverless";
import { neonEndpointId } from "./data-api.ts";

export const LEADS_DB_ROLE = "render_leads";

export type LeadsDbConfig =
  | { ok: true; url: string }
  | { ok: false; configured: boolean; reason: string };

export function leadsDbConfig(env: Record<string, string | undefined> = process.env): LeadsDbConfig {
  const url = env.DJYS_LEADS_DATABASE_URL;
  if (!url) return { ok: false, configured: false, reason: "DJYS_LEADS_DATABASE_URL not set" };
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false, configured: true, reason: "DJYS_LEADS_DATABASE_URL is not a valid URL" };
  }
  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:")
    return { ok: false, configured: true, reason: "DJYS_LEADS_DATABASE_URL must be a postgres:// URL" };
  // Refuse over-privileged credentials: only the insert-only leads role.
  if (decodeURIComponent(parsed.username) !== LEADS_DB_ROLE)
    return { ok: false, configured: true, reason: `DJYS_LEADS_DATABASE_URL must connect as ${LEADS_DB_ROLE} (insert-only role), not another role` };
  const authBaseUrl = env.NEON_AUTH_BASE_URL;
  if (!authBaseUrl)
    return { ok: false, configured: true, reason: "NEON_AUTH_BASE_URL not set (branch anchor for leads DB)" };
  const dbEp = neonEndpointId(url);
  const authEp = neonEndpointId(authBaseUrl);
  if (!dbEp || !authEp || dbEp !== authEp)
    return { ok: false, configured: true, reason: "DJYS_LEADS_DATABASE_URL and NEON_AUTH_BASE_URL are on different Neon branches (stale branch env?)" };
  return { ok: true, url };
}

export type LeadQuery = (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }>;
/** Runs fn inside one transaction as role `anonymous`. Injectable for tests. */
export type LeadTx = <T>(fn: (q: LeadQuery) => Promise<T>) => Promise<T>;

let pool: Pool | null = null;
let poolUrl = "";
function db(url: string): Pool {
  if (!pool || poolUrl !== url) {
    pool = new Pool({ connectionString: url, max: 3 });
    poolUrl = url;
    pool.on("error", () => undefined); // idle websocket closes must not crash
  }
  return pool;
}

export function leadsTx(url: string): LeadTx {
  return async (fn) => {
    const client = await db(url).connect();
    try {
      await client.query("begin");
      // RLS-shaped: from here the DB itself enforces anon insert-only.
      await client.query("set local role anonymous");
      await client.query("set local statement_timeout = '5s'");
      const out = await fn(async (sql, params) => {
        const r = await client.query(sql, params as never[]);
        return { rows: r.rows as Record<string, unknown>[], rowCount: r.rowCount };
      });
      await client.query("commit");
      return out;
    } catch (e) {
      await client.query("rollback").catch(() => undefined);
      throw e;
    } finally {
      client.release();
    }
  };
}

/** Wiring proof without Data API: published-spec count read as anonymous
 *  (specs_public_read RLS), same signal dataApiHealth gave. Counts only. */
export async function leadsDbHealth(tx?: LeadTx): Promise<{ configured: boolean; ok: boolean; detail: string; publishedSpecs?: number }> {
  const cfg = leadsDbConfig();
  if (!cfg.ok) return { configured: cfg.configured, ok: false, detail: cfg.reason };
  try {
    const run = tx ?? leadsTx(cfg.url);
    const publishedSpecs = await run(async (q) => {
      const { rows } = await q(
        "select count(*)::int as n from render.specs where status = 'active' and current_published_version is not null",
      );
      return Number(rows[0]?.n ?? 0);
    });
    return { configured: true, ok: true, detail: "direct PG anon read ok", publishedSpecs };
  } catch {
    return { configured: true, ok: false, detail: "direct PG anon read failed" };
  }
}
