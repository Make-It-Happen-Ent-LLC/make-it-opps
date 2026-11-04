import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import { incrementNeonRateLimit } from "../lib/neon-rate-limit.ts";

const ddl = readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql", import.meta.url), "utf8");
test("Neon rate window atomically increments and resets by unique window key",async()=>{
 const client = new PGlite();
 try {
   await client.exec(ddl);
   const db = drizzle(client,{schema});
   assert.equal(await incrementNeonRateLimit(db,"inquiry:ip-a:1","2026-11-04T06:00:00.000Z"),1);
   assert.equal(await incrementNeonRateLimit(db,"inquiry:ip-a:1","2026-11-04T06:00:00.000Z"),2);
   assert.equal(await incrementNeonRateLimit(db,"inquiry:ip-a:2","2026-11-04T06:10:00.000Z"),1);
   const rows=await client.query("SELECT count(*)::int AS n FROM rate_limits");
   assert.equal(rows.rows[0].n,2);
 }finally{await client.close()}
});
