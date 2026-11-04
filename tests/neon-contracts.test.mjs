import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import { applyNeonContractEvent } from "../lib/neon-contracts.ts";

const migration=readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
async function withDb(fn) {
 const client=new PGlite();
 try {
  await client.exec(migration);
  await client.exec("INSERT INTO bookings(event_date) VALUES ('2027-01-05')");
  await client.exec("INSERT INTO contracts(booking_id,provider,external_id,status) VALUES (1,'provider','contract_test_101','sent')");
  return await fn(client,drizzle(client,{schema}));
 } finally { await client.close(); }
}
test("contract webhook updates Neon contract, booking, and audit atomically",async()=>withDb(async(c,db)=>{
 const result=await applyNeonContractEvent(db,{externalId:"contract_test_101",status:"signed",signedDocumentKey:"documents/contract-101.pdf"});
 assert.equal(result.status,200);
 assert.equal((await c.query("SELECT status,document_key FROM contracts")).rows[0].status,"signed");
 assert.equal((await c.query("SELECT contract_status FROM bookings")).rows[0].contract_status,"signed");
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
 const again=await applyNeonContractEvent(db,{externalId:"contract_test_101",status:"signed"});
 assert.equal(again.status,200);
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
}));
test("contract webhook does not revert viewed contracts or modify settled contracts",async()=>withDb(async(c,db)=>{
 await applyNeonContractEvent(db,{externalId:"contract_test_101",status:"viewed"});
 await applyNeonContractEvent(db,{externalId:"contract_test_101",status:"sent"});
 assert.equal((await c.query("SELECT status FROM contracts")).rows[0].status,"viewed");
 await applyNeonContractEvent(db,{externalId:"contract_test_101",status:"declined"});
 await applyNeonContractEvent(db,{externalId:"contract_test_101",status:"signed"});
 assert.equal((await c.query("SELECT status FROM contracts")).rows[0].status,"declined");
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,2);
}));
test("unknown contract returns 404 without audit",async()=>withDb(async(c,db)=>{
 const result=await applyNeonContractEvent(db,{externalId:"not_found",status:"signed"});
 assert.equal(result.status,404);
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,0);
}));
