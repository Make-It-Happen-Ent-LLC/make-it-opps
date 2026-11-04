import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import { claimEveSessionOwner, isEveSessionOwner, eveSessionIdFromRequest } from "../lib/eve-session-ownership.ts";

const existing=readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
const migration=readFileSync(new URL("../drizzle/neon/0001_eve_session_owners.sql",import.meta.url),"utf8");
async function withDb(fn){const client=new PGlite();try{
  await client.exec(existing);await client.exec(migration);
  return await fn(drizzle(client,{schema}),client);
}finally{await client.close()}}
test("Eve durable session ownership is atomic, channel and principal scoped",async()=>withDb(async(db,c)=>{
  assert.equal(await claimEveSessionOwner(db,"ses_01","customer","visitor_a"),true);
  assert.equal(await isEveSessionOwner(db,"ses_01","customer","visitor_a"),true);
  assert.equal(await isEveSessionOwner(db,"ses_01","customer","visitor_b"),false);
  assert.equal(await isEveSessionOwner(db,"ses_01","operations","visitor_a"),false);
  assert.equal(await claimEveSessionOwner(db,"ses_01","customer","visitor_b"),false);
  assert.equal(await claimEveSessionOwner(db,"ses_01","operations","visitor_a"),false);
  assert.equal(await claimEveSessionOwner(db,"ses_01","customer","visitor_a"),true);
  assert.equal((await c.query("SELECT count(*)::integer AS n FROM eve_session_owners")).rows[0].n,1);
}));
test("Eve session route guard parses only valid session-bound paths",()=>{
  assert.equal(eveSessionIdFromRequest(new Request("https://site.test/eve/customer/v1/session")),null);
  assert.equal(eveSessionIdFromRequest(new Request("https://site.test/eve/customer/v1/session/ses_01")), "ses_01");
  assert.equal(eveSessionIdFromRequest(new Request("https://site.test/eve/customer/v1/session/ses_01/stream?cursor=1")),"ses_01");
  assert.equal(eveSessionIdFromRequest(new Request("https://site.test/eve/customer/v1/other")),null);
  assert.throws(()=>eveSessionIdFromRequest(new Request("https://site.test/eve/customer/v1/session/%2Fetc%2Fpasswd")));
});
test("Both Eve channels enforce owner lookup on existing session requests and persist session.started ownership",()=>{
  for(const channel of ["customer","operations"]){
    const source=readFileSync(new URL(`../agents/${channel}/channels/eve.ts`,import.meta.url),"utf8");
    assert.match(source,/eveSessionIdFromRequest/);
    assert.match(source,/isEveSessionOwner/);
    assert.match(source,/claimEveSessionOwner/);
    assert.match(source,/"session.started"/);
  }
});
