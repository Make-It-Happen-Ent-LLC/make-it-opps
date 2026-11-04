import test from "node:test";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRealtime, rawSql } from "@neon/realtime/server";

test("Realtime server creates sealed query capabilities without exposing SQL or credentials to the client", async () => {
  const fakeSecret = "nrt_live_1" + randomBytes(32).toString("base64url");
  const server = createRealtime({ secret: fakeSecret, db: "neondb" });
  const query = rawSql("SELECT id, event_type, stage FROM leads ORDER BY id DESC LIMIT 50");
  const capability = await server.seal({ query });
  assert.ok(capability);
  const serialized = JSON.stringify(capability);
  assert.ok(serialized.length > 30);
  assert.ok(!serialized.includes(fakeSecret));
  assert.doesNotMatch(serialized, /SELECT id, event_type/);
});

test("DJ YS query is sealed only after a real admin session and sales permission are verified", () => {
  const endpoint = readFileSync(new URL("../app/api/admin/live-inquiries/route.ts", import.meta.url), "utf8");
  const server = readFileSync(new URL("../lib/neon-realtime.ts", import.meta.url), "utf8");
  const client = readFileSync(new URL("../app/components/admin/LiveInquiries.tsx", import.meta.url), "utf8");
  assert.match(endpoint, /await requireAdminApi\(\)/);
  assert.match(endpoint, /hasStaffCapability\(user.role, "snapshot.sales"\)/);
  assert.match(endpoint, /sealAdminInquiriesQuery\(\)/);
  assert.match(endpoint, /private, no-store/);
  assert.match(server, /import "server-only"/);
  assert.match(server, /createRealtime/);
  assert.match(server, /LIMIT 50/);
  assert.doesNotMatch(client, /NEON_REALTIME_SECRET|DATABASE_URL/);
  assert.match(client, /useLiveQuery/);
  assert.match(client, /refreshQuery/);
});
