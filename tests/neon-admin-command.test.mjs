import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {drizzle} from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import {runNeonAdminCommand} from "../lib/neon-admin-command.ts";

const migration=readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
const owner={email:"owner@example.test",role:"owner"};
async function withDb(fn){
 const client=new PGlite();
 try{
  await client.exec(migration);
  await client.exec("INSERT INTO contacts(first_name,email) VALUES ('Client','client@example.test')");
  await client.exec("INSERT INTO client_groups(name,event_type,primary_contact_id) VALUES ('Client','wedding',1)");
  await client.exec("INSERT INTO leads(contact_id,client_group_id,event_type) VALUES (1,1,'wedding')");
  return await fn(client,drizzle(client,{schema}));
 } finally{await client.close();}
}
const getCount=async(c,table)=>Number((await c.query(`SELECT COUNT(*)::integer AS n FROM ${table}`)).rows[0].n);
test("owner commands update lead stage, assignment, notes, tasks with exactly one audit on retry",async()=>withDb(async(c,db)=>{
 const stage={type:"lead.stage",leadId:1,stage:"qualified",submissionKey:"leadstage-000001"};
 let r=await runNeonAdminCommand(db,owner,stage,"https://preview.example.test");assert.equal(r.status,200);
 assert.equal((await c.query("SELECT stage FROM leads WHERE id=1")).rows[0].stage,"qualified");
 r=await runNeonAdminCommand(db,owner,stage,"https://preview.example.test");
 assert.equal((await r.json()).duplicate,true);assert.equal(await getCount(c,"audit_events"),1);
 const collision=await runNeonAdminCommand(db,owner,{...stage,stage:"lost"},"https://preview.example.test");assert.equal(collision.status,409);
 const note=await runNeonAdminCommand(db,owner,{type:"lead.note",leadId:1,body:"Follow-up scheduled"},"https://preview.example.test");assert.equal(note.status,200);
 const assign=await runNeonAdminCommand(db,owner,{type:"lead.assign",leadId:1,ownerEmail:"owner@example.test",priority:"urgent"},"https://preview.example.test");assert.equal(assign.status,200);
 const task=await runNeonAdminCommand(db,owner,{type:"task.create",title:"Call client",leadId:1},"https://preview.example.test");assert.equal(task.status,200);assert.equal(await getCount(c,"tasks"),1);
 const toggle=await runNeonAdminCommand(db,owner,{type:"task.toggle",taskId:1,complete:true},"https://preview.example.test");assert.equal(toggle.status,200);
 assert.equal((await c.query("SELECT status FROM tasks WHERE id=1")).rows[0].status,"complete");
 assert.equal(await getCount(c,"audit_events"),5);
}));
test("event, package, proposal, booking and live show commands create real Neon rows",async()=>withDb(async(c,db)=>{
 const command=(v)=>runNeonAdminCommand(db,owner,v,"https://preview.example.test");
 let r=await command({type:"event.create",title:"Reception",kind:"wedding",startAt:"2027-08-01T18:00:00Z",endAt:"2027-08-01T23:00:00Z",timezone:"America/Chicago"});assert.equal(r.status,200);
 r=await command({type:"package.create",name:"Wedding Reception",audience:"wedding",description:"Music and emcee",baseAmountCents:250000});assert.equal(r.status,200);
 r=await command({type:"proposal.create",leadId:1,packageId:1});assert.equal(r.status,200);
 assert.equal(await getCount(c,"proposal_items"),1);
 await c.exec("UPDATE proposals SET status='accepted' WHERE id=1");
 r=await command({type:"booking.create",leadId:1,eventDate:"2027-08-01",depositAmountCents:50000});assert.equal(r.status,200);
 assert.equal(await getCount(c,"bookings"),1);
 const second=await command({type:"booking.create",leadId:1,eventDate:"2027-08-01",depositAmountCents:50000});assert.equal(second.status,409);
 r=await command({type:"show.create",title:"Outdoor",venue:"Venue",startsAt:"2099-01-01T20:00:00Z",guestListEnabled:true,guestListCapacity:30});assert.equal(r.status,200);
 assert.equal(await getCount(c,"shows"),1);
 r=await command({type:"package.update",packageId:1,name:"Wedding Evening",audience:"wedding",description:"Music, introductions, and emcee",baseAmountCents:275000});assert.equal(r.status,200);
 assert.equal((await c.query("SELECT name, base_amount_cents FROM packages WHERE id=1")).rows[0].name,"Wedding Evening");
 r=await command({type:"package.archive",packageId:1});assert.equal(r.status,200);
 assert.equal((await c.query("SELECT active FROM packages WHERE id=1")).rows[0].active,0);
 r=await command({type:"show.update",showId:1,title:"Outdoor night",venue:"Venue",startsAt:"2099-01-01T21:00:00Z",guestListEnabled:true,guestListCapacity:40});assert.equal(r.status,200);
 assert.equal((await c.query("SELECT title FROM shows WHERE id=1")).rows[0].title,"Outdoor night");
 r=await command({type:"show.archive",showId:1});assert.equal(r.status,200);
 assert.equal((await c.query("SELECT status FROM shows WHERE id=1")).rows[0].status,"archived");
}));
test("non-owner role cannot execute finance and staff commands; owner can bind Clerk subjects",async()=>withDb(async(c,db)=>{
 const user={email:"staff@example.test",role:"sales"};
 const denied=await runNeonAdminCommand(db,user,{type:"staff.upsert",email:"employee@example.test",displayName:"Employee",role:"sales"},"https://preview.example.test");
 assert.equal(denied.status,403);
 const created=await runNeonAdminCommand(db,owner,{type:"staff.upsert",email:"employee@example.test",displayName:"Employee",role:"sales",clerkUserId:"user_employee001"},"https://preview.example.test");
 assert.equal(created.status,200);
 assert.equal((await c.query("SELECT clerk_user_id FROM staff_members")).rows[0].clerk_user_id,"user_employee001");
}));
test("unbound staff cannot be activated and editing a deactivated role preserves access state",async()=>withDb(async(c,db)=>{
 const email="pending@example.test";
 const cmd=(v)=>runNeonAdminCommand(db,owner,v,"https://preview.example.test");
 const roles=(role,clerkUserId)=>({type:"staff.upsert",email,displayName:"Pending Staff",role,...(clerkUserId?{clerkUserId}:{})});
 const active=async()=>Number((await c.query("SELECT active FROM staff_members WHERE email=$1",[email])).rows[0].active);
 assert.equal((await cmd(roles("sales"))).status,200); assert.equal(await active(),0);
 assert.equal((await cmd({type:"staff.status",email,active:true})).status,409);
 assert.equal((await cmd(roles("sales","user_pending001"))).status,200); assert.equal(await active(),0);
 assert.equal((await cmd({type:"staff.status",email,active:true})).status,200); assert.equal(await active(),1);
 assert.equal((await cmd({type:"staff.status",email,active:false})).status,200);
 assert.equal((await cmd(roles("ops"))).status,200); assert.equal(await active(),0);
}));
