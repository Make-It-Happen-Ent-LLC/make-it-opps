import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {drizzle} from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import {runNeonPortalCommand} from "../lib/neon-portal-command.ts";
const migration=readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
const user={providerSubject:"user_client",email:"client@example.test",displayName:"Client",fullName:"Client"};
async function withDb(fn){
 const c=new PGlite();
 try{
  await c.exec(migration);
  await c.exec("INSERT INTO client_groups(name,event_type) VALUES ('Reception','wedding'),('Other','wedding')");
  await c.exec("INSERT INTO bookings(client_group_id,event_date) VALUES (1,'2027-07-01'),(2,'2027-07-02')");
  await c.exec("INSERT INTO portal_memberships(client_group_id,email,clerk_user_id,role,status) VALUES (1,'client@example.test','user_client','client','active')");
  await c.exec("INSERT INTO timeline_items(booking_id,title,category,start_at) VALUES (1,'Ceremony','schedule','2027-07-01T12:00:00Z')");
  return await fn(c,drizzle(c,{schema}));
 }finally{await c.close();}
}
const count=async(c,table)=>Number((await c.query(`SELECT count(*)::int AS n FROM ${table}`)).rows[0].n);
test("Neon portal writes music and messages with auditable retry keys",async()=>withDb(async(c,db)=>{
 const cmd={type:"music.add",bookingId:1,song:"Track",artist:"Band",requestType:"must_play",submissionKey:"music-key-000001"};
 const first=await runNeonPortalCommand(db,user,cmd);
 assert.equal(first.status,200);assert.equal(await count(c,"music_requests"),1);assert.equal(await count(c,"audit_events"),1);
 const repeated=await runNeonPortalCommand(db,user,cmd);
 assert.equal(repeated.status,200);assert.equal((await repeated.json()).duplicate,true);
 assert.equal(await count(c,"music_requests"),1);
 const changed=await runNeonPortalCommand(db,user,{...cmd,song:"Another"});
 assert.equal(changed.status,409);
 const msg=await runNeonPortalCommand(db,user,{type:"message.send",bookingId:1,body:"See you",submissionKey:"message-key-0001"});
 assert.equal(msg.status,200);assert.equal(await count(c,"messages"),1);
}));
test("Neon portal questionnaire version conflict prevents silent overwrite and timeline changes are scoped",async()=>withDb(async(c,db)=>{
 const command={type:"questionnaire.save",bookingId:1,response:{songs:["Test"]},expectedVersion:0,submit:false,submissionKey:"questionnaire-01"};
 const first=await runNeonPortalCommand(db,user,command);
 assert.equal(first.status,200);
 const stale=await runNeonPortalCommand(db,user,{...command,submissionKey:"questionnaire-02",response:{songs:["different"]}});
 assert.equal(stale.status,409);
 assert.equal(await count(c,"questionnaire_responses"),1);
 const timeline=await runNeonPortalCommand(db,user,{type:"timeline.status",bookingId:1,itemId:1,status:"confirmed",submissionKey:"timeline-key-001"});
 assert.equal(timeline.status,200);
 assert.equal((await c.query("SELECT status FROM timeline_items WHERE id=1")).rows[0].status,"confirmed");
}));
test("Neon portal prevents user from writing another client group's booking",async()=>withDb(async(c,db)=>{
 const response=await runNeonPortalCommand(db,user,{type:"message.send",bookingId:2,body:"Forbidden"});
 assert.equal(response.status,404);
 assert.equal(await count(c,"messages"),0);
}));
