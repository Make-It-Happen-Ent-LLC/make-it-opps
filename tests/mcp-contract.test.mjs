import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("MCP endpoint is authenticated, stateless Streamable HTTP", async () => {
  const [handler, security, route] = await Promise.all([
    read("lib/mcp/handler.ts"),
    read("lib/mcp/security.ts"),
    read("app/api/mcp/route.ts"),
  ]);
  assert.match(handler, /authenticateMcpRequest/);
  assert.match(handler, /application\/json/);
  assert.match(handler, /text\/event-stream/);
  assert.match(handler, /requestTargetsConfiguredResource/);
  assert.match(handler, /validateMcpOrigin/);
  assert.match(handler, /MCP_PROTOCOL_VERSIONS/);
  assert.match(handler, /cache-control/);
  assert.match(handler, /content-security-policy/);
  assert.match(security, /Authorization header/);
  assert.match(security, /INNER JOIN staff_members/);
  assert.match(security, /staff\.active AS staffActive/);
  assert.match(security, /mcp_rate_limits/);
  assert.match(route, /handleMcpRequest/);
});

test("MCP tools are narrow reads with minimal projections", async () => {
  const tools = await read("lib/mcp/tools.ts");
  const names = [...tools.matchAll(/name: "(djys_[a-z_]+)"/g)].map((match) => match[1]);
  assert.deepEqual(names, [
    "djys_list_leads",
    "djys_get_lead",
    "djys_list_calendar",
    "djys_list_bookings",
    "djys_get_booking",
    "djys_list_tasks",
    "djys_get_planning_context",
  ]);
  assert.doesNotMatch(tools, /lead\.message/);
  assert.doesNotMatch(tools, /task\.description/);
  assert.doesNotMatch(tools, /response_json/i);
  assert.doesNotMatch(tools, /payment_status/i);
  assert.doesNotMatch(tools, /amount_cents/i);
  assert.doesNotMatch(tools, /FROM\s+(?:payment_schedules|documents|messages)/i);
  assert.match(tools, /status IN \('confirmed', 'complete'\)/);
  assert.match(tools, /status IN \('approved', 'confirmed'\)/);
  assert.match(tools, /readOnlyHint: true/);
});

test("MCP capability mapping reuses the shared staff authorization policy", async () => {
  const capabilities = await read("lib/mcp/capabilities.ts");
  assert.match(capabilities, /\.\.\/authorization/);
  assert.match(capabilities, /hasStaffCapability/);
  assert.match(capabilities, /"tokens:manage": \["staff\.manage"\]/);
  assert.doesNotMatch(capabilities, /ROLE_CAPABILITIES/);
});

test("MCP security migration stores hashes, limits, and idempotency records", async () => {
  const migration = await read("drizzle/0002_mcp_security.sql");
  assert.match(migration, /CREATE TABLE IF NOT EXISTS mcp_access_tokens/);
  assert.match(migration, /token_hash TEXT NOT NULL UNIQUE/);
  assert.doesNotMatch(migration, /plaintext|raw_token|access_token TEXT/i);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS mcp_rate_limits/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS mcp_idempotency_keys/);
  assert.match(migration, /CHECK \(state IN \('pending', 'completed'\)\)/);
});

test("MCP token provisioning is private, owner-gated, and one-time", async () => {
  const route = await read("app/api/mcp/tokens/route.ts");
  const tokens = await read("lib/mcp/tokens.ts");
  assert.match(route, /requireAdminApi/);
  assert.match(route, /validatePrivateOrigin/);
  assert.match(route, /consumeMcpRateLimit/);
  assert.match(route, /Copy this token now\. It cannot be retrieved again\./);
  assert.match(tokens, /hasStaffCapability\(staff\.role, "staff\.manage"\)/);
  assert.match(tokens, /token_hash/);
  assert.doesNotMatch(tokens, /console\.(?:log|info|debug)/);
});

test("MCP mutations cannot bypass a canonical atomic adapter", async () => {
  const idempotency = await read("lib/mcp/idempotency.ts");
  assert.match(idempotency, /McpTransactionalMutationAdapter/);
  assert.match(idempotency, /executeAtomically/);
  assert.match(idempotency, /no built-in raw-SQL/i);
  assert.doesNotMatch(idempotency, /\.prepare\(/);
});

test("SPEC is explicit about bearer provisioning and the OAuth limitation", async () => {
  const spec = await read("SPEC.md");
  assert.match(spec, /opaque high-entropy bearer token/i);
  assert.match(spec, /OAuth:\*\* not implemented or claimed/i);
  assert.match(spec, /MCP_TOKEN_PEPPER/);
  assert.match(spec, /No flow needs a custom view/i);
});
