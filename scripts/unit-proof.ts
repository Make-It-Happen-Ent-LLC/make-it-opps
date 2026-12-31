// Unit proof: catalog per-entry schemas + typed actions, staff allowlist,
// Data API branch-consistency guard, booking lead validation/submit (mocked
// fetch — no network, no customer data, no DB writes).
import assert from "node:assert";
import { catalog, catalogActionNames, catalogPropKeys, props } from "../lib/catalog.ts";
import { isStaffEmail, isStaffId, parseStaffIds } from "../lib/staff-allowlist.ts";
import { dataApiConfig } from "../lib/data-api.ts";
import { leadInput, leadRow, submitLead } from "../lib/leads.ts";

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
console.log("UNIT PROOF OK");
