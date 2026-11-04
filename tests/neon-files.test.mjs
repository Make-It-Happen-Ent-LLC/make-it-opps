import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import { saveNeonDocument, canReadNeonDocument } from "../lib/neon-files.ts";

const migration = readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
async function withDb(fn) {
 const c=new PGlite();
 try{
  await c.exec(migration);
  await c.exec("INSERT INTO client_groups(name,event_type) VALUES ('Client','wedding')");
  await c.exec("INSERT INTO bookings(client_group_id,event_date) VALUES (1,'2027-11-20')");
  await c.exec("INSERT INTO portal_memberships(client_group_id,email,clerk_user_id,role,status) VALUES (1,'client@example.test','user_client','client','accepted'),(1,'planner@example.test','user_planner','planner','active')");
  return await fn(c,drizzle(c,{schema}));
 }finally{await c.close();}
}
function fakeStore(){
 const objects=new Map();
 return {objects, async put(key,bytes,contentType){objects.set(key,{bytes,contentType})},async delete(key){objects.delete(key)}};
}
const input={bookingId:1, documentType:"invoice", name:"invoice.pdf", visibility:"client", contentType:"application/pdf", bytes:new Uint8Array([1,2,3]), uploadedBy:"owner@example.test"};
test("private Neon document upload persists metadata and audit with content-type",async()=>withDb(async(c,db)=>{
 const store=fakeStore();
 const saved=await saveNeonDocument(db,store,input);
 assert.equal(saved.id,1);
 assert.equal(store.objects.get(saved.objectKey).contentType,"application/pdf");
 const rows=(await c.query("SELECT object_key,visibility FROM documents")).rows;
 assert.equal(rows[0].object_key,saved.objectKey);
 assert.equal(rows[0].visibility,"client");
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
 assert.equal(await canReadNeonDocument(db,saved.id,{providerSubject:"user_client",email:"client@example.test"},null),true);
 assert.equal(await canReadNeonDocument(db,saved.id,{providerSubject:"user_planner",email:"planner@example.test"},null),false);
 assert.equal(await canReadNeonDocument(db,saved.id,{providerSubject:"user_fake",email:"client@example.test"},null),false);
}));
test("failed document metadata transaction deletes previously uploaded object",async()=>withDb(async(c,db)=>{
 const store=fakeStore();
 await c.exec("ALTER TABLE documents ADD CONSTRAINT reject_doc CHECK (name <> 'invoice.pdf')");
 await assert.rejects(saveNeonDocument(db,store,input));
 assert.equal(store.objects.size,0);
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,0);
}));
test("staff access to financial documents requires finance capability",async()=>withDb(async(c,db)=>{
 const s=fakeStore();const doc=await saveNeonDocument(db,s,input);
 assert.equal(await canReadNeonDocument(db,doc.id,{providerSubject:"user_staff",email:"staff@example.test"},"sales"),false);
 assert.equal(await canReadNeonDocument(db,doc.id,{providerSubject:"user_owner",email:"owner@example.test"},"owner"),true);
}));
