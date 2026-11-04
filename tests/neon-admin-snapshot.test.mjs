import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import { getNeonAdminSnapshot } from "../lib/neon-admin-data.ts";

const migration=readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
test("Neon admin snapshot reads every operational panel from PostgreSQL, not D1",async()=>{
 const client=new PGlite();
 try{
  await client.exec(migration);
  await client.exec("INSERT INTO contacts(first_name,last_name,email) VALUES ('Ada','Stone','ada@example.test')");
  await client.exec("INSERT INTO client_groups(name,primary_contact_id,event_type) VALUES ('Ada Wedding',1,'wedding')");
  await client.exec("INSERT INTO leads(contact_id,client_group_id,event_type,event_date,stage,priority,estimated_value) VALUES (1,1,'wedding','2027-07-12','new','high',1800)");
  await client.exec("INSERT INTO tasks(title,lead_id) VALUES ('Call Ada',1)");
  const snapshot=await getNeonAdminSnapshot(drizzle(client,{schema}));
  assert.equal(snapshot.storageMode,"neon");
  assert.equal(snapshot.leads.length,1);
  assert.equal(snapshot.leads[0].name,"Ada Stone");
  assert.equal(snapshot.leads[0].priority,"high");
  assert.equal(snapshot.clients.length,1);
  assert.equal(snapshot.metrics.openTasks,1);
  assert.equal(snapshot.tasks[0].title,"Call Ada");
  assert.equal(snapshot.metrics.pipelineValue,1800);
  assert.deepEqual(snapshot.bookings,[]);
  assert.deepEqual(snapshot.payments,[]);
  assert.ok(snapshot.generatedAt);
 }finally{await client.close();}
});
test("Neon admin snapshot does not fabricate metrics when no records exist",async()=>{
 const client=new PGlite();
 try{
  await client.exec(migration);
  const snapshot=await getNeonAdminSnapshot(drizzle(client,{schema}));
  assert.equal(snapshot.metrics.pipelineValue,0);
  assert.equal(snapshot.metrics.collectedRevenue,0);
  assert.equal(snapshot.metrics.openTasks,0);
  assert.deepEqual(snapshot.leads,[]);
 }finally{await client.close();}
});
