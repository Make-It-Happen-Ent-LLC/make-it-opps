import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {drizzle} from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import {getNeonPortalSnapshot,getNeonPortalMembership} from "../lib/neon-portal-data.ts";
const migration=readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
const user={providerSubject:"user_clerk_alice",email:"alice@example.test",displayName:"Alice",fullName:"Alice"};
async function withPortal(fn){
 const client=new PGlite();
 try{
  await client.exec(migration);
  await client.exec("INSERT INTO client_groups(name,event_type) VALUES ('Alice Wedding','wedding')");
  await client.exec("INSERT INTO bookings(client_group_id,event_date) VALUES (1,'2027-08-03')");
  await client.exec("INSERT INTO portal_memberships(client_group_id,email,role,status) VALUES (1,'alice@example.test','client','invited')");
  return await fn(client,drizzle(client,{schema}));
 }finally{await client.close();}
}
test("verified Clerk subject accepts invited portal membership exactly once",async()=>withPortal(async(c,db)=>{
 const member=await getNeonPortalMembership(db,user,1);
 assert.equal(member.status,"accepted");
 assert.equal(member.clerkUserId,user.providerSubject);
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
 const snapshot=await getNeonPortalSnapshot(db,user);
 assert.equal(snapshot.clientGroup.name,"Alice Wedding");
 assert.equal(snapshot.user.email,"alice@example.test");
 assert.equal(snapshot.bookings.length,1);
 assert.deepEqual(snapshot.bookings[0].timeline,[]);
 await getNeonPortalSnapshot(db,user);
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
}));
test("portal membership rejects a different signed-in subject with the same verified email",async()=>withPortal(async(c,db)=>{
 await getNeonPortalMembership(db,user,1);
 const imposter={...user,providerSubject:"user_clerk_another"};
 assert.equal(await getNeonPortalSnapshot(db,imposter),null);
 assert.equal(await getNeonPortalMembership(db,imposter,1),null);
}));
test("client role gets financials, planner role does not",async()=>withPortal(async(c,db)=>{
 const clientSnap=await getNeonPortalSnapshot(db,user);
 assert.ok("payments" in clientSnap.bookings[0]);
 await c.query("UPDATE portal_memberships SET role='planner' WHERE id=1");
 const plannerSnap=await getNeonPortalSnapshot(db,user);
 assert.equal("payments" in plannerSnap.bookings[0],false);
 assert.equal("balanceDueCents" in plannerSnap.bookings[0],false);
}));
