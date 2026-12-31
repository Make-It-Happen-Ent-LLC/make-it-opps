// Live audit proof — DJ YS Neon preview only. No secret values printed.
// Run: node --env-file=.env.local scripts/neon-audit-proof.ts
// AUDIT_SKIP_SIGNUP=1 skips creating a throwaway Auth user on reruns.
// Creates one throwaway proof spec (printed as PROOF_SLUG); render_app
// cannot delete published versions by design, so clean it up with owner
// SQL: null the spec pointers, delete its spec_versions, delete the spec.
import { Pool } from "@neondatabase/serverless";
import { specStore, specStoreBackend } from "../lib/spec-store.ts";
import { publishedSpec } from "../lib/store.ts";
import { randomBytes } from "node:crypto";

const env = process.env;
const log = (k: string, v: unknown) => console.log(k, typeof v === "string" ? v : JSON.stringify(v));
log("backend", specStoreBackend);
for (const n of ["DATABASE_AUTHENTICATED_URL","DJYS_AGENT_SUBJECT","NEON_AUTH_BASE_URL","NEON_AUTH_JWKS_URL","NEON_DATA_API_URL","NEON_STORAGE_BUCKET","NEON_STORAGE_ENDPOINT","NEON_STORAGE_REGION"])
  log(`env ${n}`, env[n] ? "set" : "MISSING");

const docs = await specStore.list();
log("specstore.list", docs.map(d => `${d.slug}[${d.versions.map(v=>`v${v.version}:${v.status}`).join(",")}]`));

// --- direct PG as render_app (RLS role) ---
const pool = new Pool({ connectionString: env.DATABASE_AUTHENTICATED_URL, max: 2 });
pool.on("error", () => undefined);
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p as never[])).rows;
log("pg identity", await q("select current_user as role, current_database() as db"));
log("render tables/rls", await q(`select count(*)::int tables,
  count(*) filter (where relrowsecurity)::int rls_enabled,
  count(*) filter (where relforcerowsecurity)::int rls_forced
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='render' and c.relkind='r'`));
log("render table names", (await q(`select table_name from information_schema.tables where table_schema='render' order by 1`)).map((r:any)=>r.table_name));
log("policies", await q(`select count(*)::int policies, count(distinct tablename)::int tables_with_policies from pg_policies where schemaname='render'`));
log("publish_spec fn", await q(`select proname, pg_get_function_identity_arguments(p.oid) args from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='render' order by 1`));
async function qSubject(sql: string, p: unknown[] = []) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("select set_config('app.subject', $1, true)", [env.DJYS_AGENT_SUBJECT]);
    const r = await c.query(sql, p as never[]);
    await c.query("commit");
    return r.rows;
  } finally { c.release(); }
}
log("counts no-subject (published-only expected)", await q(`select (select count(*)::int from render.specs) specs_visible_member,
  (select count(*)::int from render.spec_versions) versions_visible_member,
  (select count(*)::int from render.spec_versions where state='published') published,
  (select count(*)::int from render.spec_versions where state='draft') drafts,
  (select count(*)::int from render.media_assets) media,
  (select count(*)::int from render.tenant_members) members_visible`));
log("counts member-subject", await qSubject(`select (select count(*)::int from render.specs) specs,
  (select count(*)::int from render.spec_versions) versions,
  (select count(*)::int from render.spec_versions where state='published') published,
  (select count(*)::int from render.spec_versions where state='draft') drafts,
  (select count(*)::int from render.spec_versions where state='archived') archived,
  (select count(*)::int from render.media_assets) media,
  (select count(*)::int from render.tenant_members) members_visible`));
// non-member subject in one tx
{
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("select set_config('app.subject','audit-nonmember-subject',true)");
    const r = await c.query(`select (select count(*)::int from render.spec_versions) versions,
      (select count(*)::int from render.spec_versions where state='draft') drafts,
      (select count(*)::int from render.leads) leads,
      (select count(*)::int from render.promos) promos`);
    log("rls non-member render_app", r.rows);
    await c.query("rollback");
  } finally { c.release(); }
}

// --- Auth: JWKS + anonymous token + throwaway sign-up (preview, non-member) ---
const authBase = env.NEON_AUTH_BASE_URL!.replace(/\/$/, "");
const jwks = await fetch(env.NEON_AUTH_JWKS_URL!);
const jwksBody: any = await jwks.json().catch(() => ({}));
log("auth jwks", { status: jwks.status, keys: jwksBody.keys?.length, kty: jwksBody.keys?.map((k:any)=>k.kty) });

async function getToken(cookie?: string, anon = false) {
  const r = await fetch(`${authBase}/token${anon ? "/anonymous" : ""}`, { headers: cookie ? { cookie } : {} });
  const b: any = await r.json().catch(() => ({}));
  const jwt = b.token ?? b.access_token ?? null;
  let claims: any = null;
  if (jwt) { try { claims = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString()); } catch {} }
  return { status: r.status, jwt, claims: claims && { role: claims.role, sub_present: !!claims.sub, exp: claims.exp } };
}
const anon = await getToken(undefined, true);
log("auth anonymous token", { status: anon.status, claims: anon.claims });

const ts = Date.now();
let authTok: Awaited<ReturnType<typeof getToken>> = { status: 0, jwt: null, claims: null };
if (env.AUDIT_SKIP_SIGNUP !== "1") {
const email = `djys-neon-audit-${ts}@example.com`;
const password = randomBytes(18).toString("base64url") + "Aa1!";
const su = await fetch(`${authBase}/sign-up/email`, {
  method: "POST", headers: { "content-type": "application/json", origin: "http://localhost:4317" },
  body: JSON.stringify({ email, password, name: "DJYS Neon Audit Proof" }),
});
const cookie = (su.headers.get("set-cookie") ?? "").split(";")[0];
log("auth sign-up throwaway", { status: su.status, cookie_present: !!cookie, email });
const sess = await fetch(`${authBase}/get-session`, { headers: { cookie, origin: "http://localhost:4317" } });
log("auth get-session", { status: sess.status });
authTok = await getToken(cookie);
log("auth authenticated token", { status: authTok.status, claims: authTok.claims });
} else log("auth sign-up", "skipped (AUDIT_SKIP_SIGNUP=1)");

// --- Data API ---
const api = env.NEON_DATA_API_URL!.replace(/\/$/, "");
async function dataApi(path: string, jwt?: string | null) {
  const r = await fetch(`${api}/${path}`, { headers: {
    "accept-profile": "render", accept: "application/json",
    ...(jwt ? { authorization: `Bearer ${jwt}` } : {}),
  }});
  const b: any = await r.json().catch(() => null);
  return { status: r.status, rows: Array.isArray(b) ? b.length : undefined,
    slugs: Array.isArray(b) && b[0]?.slug ? b.map((x:any)=>x.slug) : undefined,
    states: Array.isArray(b) && b[0]?.state ? [...new Set(b.map((x:any)=>x.state))] : undefined,
    code: !Array.isArray(b) ? (b?.code ?? b?.message ?? undefined) : undefined };
}
log("dataapi no-token specs", await dataApi("specs?select=slug"));
log("dataapi anon specs", await dataApi("specs?select=slug,current_published_version&order=slug", anon.jwt));
log("dataapi anon spec_versions", await dataApi("spec_versions?select=version,state", anon.jwt));
log("dataapi anon leads", await dataApi("leads?select=id", anon.jwt));
log("dataapi anon promos", await dataApi("promos?select=id", anon.jwt));
if (authTok.jwt) {
  log("dataapi auth-nonmember specs", await dataApi("specs?select=slug&order=slug", authTok.jwt));
  log("dataapi auth-nonmember leads", await dataApi("leads?select=id", authTok.jwt));
  log("dataapi auth-nonmember spec_versions", await dataApi("spec_versions?select=version,state", authTok.jwt));
}

// --- SpecStore round-trip + draft invisibility + atomic publish ---
const slug = `blog-neon-audit-proof-${ts}`;
const base = docs.find(d => d.slug === "blog-first-dance-tips") ?? docs[0];
const specJson = publishedSpec(base)!.spec;
const draft1 = await specStore.saveDraft(slug, "Neon Audit Proof (throwaway)", `/blog/${slug}`, specJson, "lane-b audit proof draft v1");
log("roundtrip draft1", draft1.versions.map(v=>`v${v.version}:${v.status}`));
log("anon sees draft spec?", await dataApi(`specs?select=slug&slug=eq.${slug}`, anon.jwt));
const specIdRows = await qSubject("select id from render.specs where slug=$1", [slug]);
const specId = specIdRows[0]?.id;
log("anon sees draft versions?", await dataApi(`spec_versions?select=version,state&spec_id=eq.${specId}`, anon.jwt));
const pub1 = await specStore.publish(slug, 1);
log("roundtrip publish1", pub1.versions.map(v=>`v${v.version}:${v.status}`));
log("anon sees published spec?", await dataApi(`specs?select=slug,current_published_version&slug=eq.${slug}`, anon.jwt));
log("anon sees published version?", await dataApi(`spec_versions?select=version,state&spec_id=eq.${specId}`, anon.jwt));
const draft2 = await specStore.saveDraft(slug, "Neon Audit Proof (throwaway)", `/blog/${slug}`, specJson, "lane-b audit proof draft v2");
log("roundtrip draft2", draft2.versions.map(v=>`v${v.version}:${v.status}`));
log("anon during draft2 (must be v1 published only)", await dataApi(`spec_versions?select=version,state&spec_id=eq.${specId}&order=version`, anon.jwt));
const pub2 = await specStore.publish(slug, 2);
log("roundtrip publish2 (v1 archived, one published)", pub2.versions.map(v=>`v${v.version}:${v.status}`));
log("anon after publish2", await dataApi(`spec_versions?select=version,state&spec_id=eq.${specId}&order=version`, anon.jwt));
log("db pointer", await qSubject("select slug,current_draft_version,current_published_version from render.specs where slug=$1", [slug]));
log("PROOF_SLUG", slug);
log("PROOF_SPEC_ID", specId);

// --- Storage unauthenticated read must fail (private bucket) ---
const objUrl = `${env.NEON_STORAGE_ENDPOINT!.replace(/\/$/,"")}/${env.NEON_STORAGE_BUCKET}/agent/proof-2026-12-30.txt`;
const unauth = await fetch(objUrl);
log("storage unauth GET private object", { status: unauth.status });

await pool.end();
process.exit(0);
