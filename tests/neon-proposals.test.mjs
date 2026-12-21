import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {drizzle} from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import {loadNeonPublicProposal,respondToNeonProposal} from "../lib/neon-proposals.ts";
const migration=readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
const token="verysecretpublicproposal1234567890";
async function withProposal(fn){
 const c=new PGlite();
 try{
  await c.exec(migration);
  await c.exec("INSERT INTO contacts(first_name,email) VALUES ('Ada','ada@example.test')");
  await c.exec("INSERT INTO leads(contact_id,event_type) VALUES (1,'wedding')");
  await c.exec("INSERT INTO packages(name,audience,description,base_amount_cents) VALUES ('Premium','wedding','Music',200000)");
  await c.query("INSERT INTO proposals(lead_id,package_id,total_amount_cents,public_token) VALUES (1,1,200000,$1)",[token]);
  await c.exec("INSERT INTO proposal_items(proposal_id,label,quantity,unit_amount_cents) VALUES (1,'Premium',1,200000)");
  return await fn(c,drizzle(c,{schema}));
 }finally{await c.close();}
}
test("draft proposal stays private; sent proposal renders immutable line items and records view",async()=>withProposal(async(c,db)=>{
 assert.equal(await loadNeonPublicProposal(db,token),null);
 await c.exec("UPDATE proposals SET status='sent'");
 const data=await loadNeonPublicProposal(db,token);
 assert.equal(data.proposal.status,"viewed");
 assert.equal(data.items.length,1);
 assert.equal(data.pkg.name,"Premium");
 assert.equal(data.contact.firstName,"Ada");
 await c.exec("UPDATE proposal_items SET description='Music' WHERE proposal_id=1");
 await c.exec("UPDATE packages SET name='Renamed catalog', description='Changed catalog scope', base_amount_cents=1");
 const afterEdit=await loadNeonPublicProposal(db,token);
 assert.equal(afterEdit.pkg.name,"Premium");
 assert.equal(afterEdit.pkg.description,"Music");
 assert.equal(afterEdit.proposal.totalAmountCents,200000);
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
 await loadNeonPublicProposal(db,token);
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
}));
test("public proposal accept persists once, advances lead and explicitly reports absent contract integration",async()=>withProposal(async(c,db)=>{
 await c.exec("UPDATE proposals SET status='sent'");
 const response=await respondToNeonProposal(db,{token,action:"accept"});
 assert.equal(response.status,200);
 const body=await response.json();
 assert.equal(body.status,"accepted");
 assert.equal(body.contractHandoff,"not_configured");
 assert.equal((await c.query("SELECT stage FROM leads WHERE id=1")).rows[0].stage,"contract_pending");
 const repeated=await respondToNeonProposal(db,{token,action:"decline"});
 assert.equal((await repeated.json()).status,"accepted");
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
}));
test("expired proposals cannot be accepted and unauthenticated tokens do not reveal other proposals",async()=>withProposal(async(c,db)=>{
 await c.exec("UPDATE proposals SET status='sent',expires_at='2000-01-01T00:00:00Z'");
 const response=await respondToNeonProposal(db,{token,action:"accept"});
 assert.equal(response.status,409);
 assert.equal((await c.query("SELECT status FROM proposals")).rows[0].status,"expired");
 const missing=await respondToNeonProposal(db,{token:"anotherfakeopaqueid123456789",action:"accept"});
 assert.equal(missing.status,404);
}));
