// Unit proof: catalog per-entry schemas + typed actions, staff allowlist,
// Data API branch-consistency guard, booking lead validation/submit (mocked
// fetch — no network, no customer data, no DB writes).
import assert from "node:assert";
import { catalog, catalogActionNames, catalogPropKeys, props } from "../lib/catalog.ts";
import { isStaffEmail, isStaffId, parseStaffIds } from "../lib/staff-allowlist.ts";
import { dataApiConfig } from "../lib/data-api.ts";
import { leadInput, leadRow, submitLead, submitLeadDirect } from "../lib/leads.ts";
import { leadsDbConfig, leadsDbHealth, type LeadTx } from "../lib/leads-db.ts";
import { gaMeasurementId } from "../lib/analytics.ts";

const spec = (type: string, p: object, on?: object) => ({
  root: "x",
  elements: { x: { type, props: props(p as never), children: [], ...(on ? { on } : {}) } },
});

// --- catalog: per-entry schemas ---
assert.equal(Object.keys(catalogPropKeys).length, 71, "71 catalog entries with prop subsets");
assert.ok(catalogPropKeys.AvailabilityForm.includes("initialEventType"));
assert.ok(!catalogPropKeys.ArrowMark.includes("headline"), "ArrowMark is direction-only");
assert.equal(catalogPropKeys.ConversionEvents.length, 0, "non-visual takes no content props");
// allowed non-null passes; irrelevant non-null fails; nulls everywhere pass (existing specs)
assert.ok(catalog.validate(spec("ArrowMark", { direction: "down" }) as never).success);
assert.ok(!catalog.validate(spec("ArrowMark", { headline: "nope" }) as never).success, "irrelevant prop must fail");
assert.ok(catalog.validate(spec("ArrowMark", {}) as never).success, "all-null props stay valid");
assert.ok(!catalog.validate(spec("AvailabilityForm", { direction: "down" }) as never).success);
assert.ok(catalog.validate(spec("AvailabilityForm", { headline: "Check", initialEventType: "wedding" }) as never).success);
assert.ok(!catalog.validate(spec("NopeComponent", {}) as never).success, "unknown component fails");
// typed actions
assert.deepEqual([...catalogActionNames].sort(), ["navigate", "submitInquiry"]);
assert.ok(catalog.validate(spec("AvailabilityForm", { headline: "x" },
  { submit: { action: "submitInquiry", params: { eventType: "wedding", sourcePage: "/booking" } } }) as never).success,
  "submit event binds submitInquiry action");
console.log("catalog per-entry schemas + actions ok");

// --- staff allowlist ---
assert.deepEqual(parseStaffIds(" a, b ,,c "), ["a", "b", "c"]);
assert.deepEqual(parseStaffIds(undefined), []);
assert.ok(isStaffId("a", "a,b") && !isStaffId("x", "a,b") && !isStaffId("", "a") && !isStaffId("a", undefined));
assert.ok(isStaffEmail("Johnny@MakeItHappenEntLLC.com", undefined));
assert.ok(isStaffEmail("dj@example.com", "DJ@example.com"));
assert.ok(!isStaffEmail("dj@example.com", undefined) && !isStaffEmail("evil@makeithappenentllc.com.evil.com", undefined));
console.log("staff allowlist ok");

// --- Data API branch consistency ---
const same = { NEON_DATA_API_URL: "https://ep-weathered-heart-bo6o48j6.apirest.c-2.us-east-2.aws.neon.tech/neondb/rest/v1", NEON_AUTH_BASE_URL: "https://ep-weathered-heart-bo6o48j6.neonauth.c-2.us-east-2.aws.neon.tech/neondb/auth" };
assert.ok(dataApiConfig(same).ok, "same branch endpoint ok");
const stale = { ...same, NEON_DATA_API_URL: "https://ep-wispy-band-bnaskaxs.apirest.c-2.us-east-2.aws.neon.tech/neondb/rest/v1" };
assert.ok(!dataApiConfig(stale).ok, "stale other-branch Data API URL fails closed");
assert.ok(!dataApiConfig({}).ok, "missing env fails closed");
console.log("data-api consistency guard ok");

// --- leads validation + row ---
const good = leadInput.parse({ name: "Ada Lovelace", email: "ADA@Example.com", eventType: "wedding", eventDate: "2027-06-01", venue: "Saint Paul" });
const row = leadRow(good, "tenant-uuid", "project-uuid");
assert.equal(row.first_name, "Ada"); assert.equal(row.last_name, "Lovelace");
assert.equal(row.stage, "new"); assert.equal(row.source, "website");
assert.ok(row.submission_key.startsWith("web:"));
assert.equal(leadRow(good, "t", "p").submission_key, row.submission_key, "idempotency key stable");
assert.ok(!leadInput.safeParse({ name: "", email: "nope", eventType: "party" }).success);
assert.ok(!leadInput.safeParse({ name: "A", email: "a@b.com", eventType: "wedding", admin: true }).success, "strict: no extra fields");

// --- leads submit (mocked Data API) ---
process.env.NEON_DATA_API_URL = same.NEON_DATA_API_URL;
process.env.NEON_AUTH_BASE_URL = same.NEON_AUTH_BASE_URL;
process.env.DJYS_TENANT_ID = "tenant-uuid";
const calls: string[] = [];
const mockFetch = (async (url: string, init?: RequestInit) => {
  calls.push(`${init?.method ?? "GET"} ${url}`);
  if (url.endsWith("/token/anonymous")) return Response.json({ token: "anon-jwt" });
  if (url.includes("/projects?")) return Response.json([{ id: "project-uuid", tenant_id: "tenant-uuid" }]);
  if (url.endsWith("/leads")) return new Response(null, { status: 201 });
  return new Response(null, { status: 404 });
}) as typeof fetch;
assert.deepEqual(await submitLead(good, mockFetch), { ok: true, duplicate: false });
assert.ok(calls.some((c) => c.startsWith("POST") && c.endsWith("/leads")), "lead inserted via Data API");
// honeypot: dropped, no network
calls.length = 0;
assert.deepEqual(await submitLead({ ...good, company: "spam" }, mockFetch), { ok: true, duplicate: false });
assert.equal(calls.length, 0, "honeypot makes no request");
// duplicate submission_key -> ok duplicate
const dupFetch = (async (url: string) => {
  if (url.endsWith("/token/anonymous")) return Response.json({ token: "anon-jwt" });
  if (url.includes("/projects?")) return Response.json([{ id: "project-uuid" }]);
  return Response.json({ code: "23505" }, { status: 409 });
}) as typeof fetch;
assert.deepEqual(await submitLead(good, dupFetch), { ok: true, duplicate: true });
// stale branch env -> 503 fail closed, no insert attempted
process.env.NEON_DATA_API_URL = stale.NEON_DATA_API_URL;
const blocked = await submitLead(good, mockFetch);
assert.ok(!blocked.ok && blocked.status === 503, "stale Data API env blocks lead submit");
console.log("booking leads ok");

// --- leads direct PG (option 3; mocked tx — no network, no DB) ---
const leadsUrl = "postgresql://render_leads:pw@ep-weathered-heart-bo6o48j6.c-2.us-east-2.aws.neon.tech/neondb?sslmode=require";
assert.ok(leadsDbConfig({ DJYS_LEADS_DATABASE_URL: leadsUrl, NEON_AUTH_BASE_URL: same.NEON_AUTH_BASE_URL }).ok, "same-branch render_leads ok");
assert.ok(!leadsDbConfig({ NEON_AUTH_BASE_URL: same.NEON_AUTH_BASE_URL }).ok, "missing direct env not ok");
const staleDb = leadsDbConfig({ DJYS_LEADS_DATABASE_URL: leadsUrl.replace("ep-weathered-heart-bo6o48j6", "ep-wispy-band-bnaskaxs"), NEON_AUTH_BASE_URL: same.NEON_AUTH_BASE_URL });
assert.ok(!staleDb.ok && staleDb.configured, "stale-branch direct env fails closed");
for (const badUser of ["render_app", "neondb_owner"]) {
  const c = leadsDbConfig({ DJYS_LEADS_DATABASE_URL: leadsUrl.replace("render_leads", badUser), NEON_AUTH_BASE_URL: same.NEON_AUTH_BASE_URL });
  assert.ok(!c.ok && c.configured, `${badUser} credential rejected for public leads`);
}
assert.ok(!leadsDbConfig({ DJYS_LEADS_DATABASE_URL: leadsUrl }).ok, "missing branch anchor fails closed");

// fake transaction runner: records statements, canned project row
const stmts: { sql: string; params?: unknown[] }[] = [];
const fakeTx = (insertError?: { code: string }): LeadTx => async (fn) =>
  fn(async (sql, params) => {
    stmts.push({ sql, params });
    if (sql.includes("from render.projects")) return { rows: [{ id: "project-uuid" }], rowCount: 1 };
    if (sql.includes("insert into render.leads")) {
      if (insertError) throw Object.assign(new Error("db detail must not leak"), insertError);
      return { rows: [], rowCount: 1 };
    }
    if (sql.includes("count(*)")) return { rows: [{ n: 8 }], rowCount: 1 };
    return { rows: [], rowCount: 0 };
  });
stmts.length = 0;
assert.deepEqual(await submitLeadDirect(good, "tenant-uuid", "dj-ys-site", fakeTx()), { ok: true, duplicate: false });
const ins = stmts.find((s) => s.sql.includes("insert into render.leads"));
assert.ok(ins && ins.sql.includes("'new'") && !/returning|on conflict/i.test(ins.sql), "fixed insert, stage new, no read-back");
assert.ok(!/owner_subject|estimated_value|promo_id/.test(ins!.sql), "caller cannot set owner/value/promo");
assert.equal((ins!.params as unknown[])[4], "ada@example.com", "parameterized email");
assert.ok(!stmts.some((s) => /update|delete/i.test(s.sql)), "no update/delete path");
// duplicate submission_key (23505) -> ok duplicate; other DB error -> 502, no leak
assert.deepEqual(await submitLeadDirect(good, "tenant-uuid", "dj-ys-site", fakeTx({ code: "23505" })), { ok: true, duplicate: true });
const dbFail = await submitLeadDirect(good, "tenant-uuid", "dj-ys-site", fakeTx({ code: "42501" }));
assert.ok(!dbFail.ok && dbFail.status === 502 && !dbFail.error.includes("db detail"), "DB error mapped, not leaked");
// routing: direct env set -> direct path, Data API never called
process.env.DJYS_LEADS_DATABASE_URL = leadsUrl;
process.env.NEON_AUTH_BASE_URL = same.NEON_AUTH_BASE_URL;
calls.length = 0;
assert.deepEqual(await submitLead(good, mockFetch, { tx: fakeTx() }), { ok: true, duplicate: false });
assert.equal(calls.length, 0, "direct path makes no Data API request");
// set-but-stale direct env -> 503, no fallthrough to Data API
process.env.DJYS_LEADS_DATABASE_URL = leadsUrl.replace("ep-weathered-heart-bo6o48j6", "ep-wispy-band-bnaskaxs");
const staleBlocked = await submitLead(good, mockFetch, { tx: fakeTx() });
assert.ok(!staleBlocked.ok && staleBlocked.status === 503 && calls.length === 0, "stale direct env blocks, no fallback");
// health: anon published-spec count via direct PG
process.env.DJYS_LEADS_DATABASE_URL = leadsUrl;
assert.deepEqual(await leadsDbHealth(fakeTx()), { configured: true, ok: true, detail: "direct PG anon read ok", publishedSpecs: 8 });
delete process.env.DJYS_LEADS_DATABASE_URL;
console.log("booking leads direct-PG ok");
// --- analytics: GA env-gated, never a fake ID ---
assert.equal(gaMeasurementId({}), null, "GA unset -> no gtag");
assert.equal(gaMeasurementId({ NEXT_PUBLIC_GA_MEASUREMENT_ID: "" }), null);
assert.equal(gaMeasurementId({ NEXT_PUBLIC_GA_MEASUREMENT_ID: "UA-123" }), null, "non-GA4 id rejected");
assert.equal(gaMeasurementId({ NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-ABC123XYZ0" }), "G-ABC123XYZ0");
assert.equal(gaMeasurementId({ NEXT_PUBLIC_GA_MEASUREMENT_ID: " G-ABC123XYZ0 " }), "G-ABC123XYZ0");
assert.equal(gaMeasurementId({ NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-ABC';evil()" }), null, "injection-shaped id rejected");
console.log("analytics GA gate ok");
console.log("UNIT PROOF OK");
