import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import { registerNeonGuest } from "../lib/neon-guest-list.ts";

const migration = readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
const input={showId:1,name:"DJ Guest",email:" Guest@Example.test ",phone:null,partySize:2};
const withDb=async fn=>{
 const c=new PGlite();
 try{await c.exec(migration);await c.exec("INSERT INTO shows (title,venue,starts_at,guest_list_enabled,guest_list_capacity) VALUES ('Show','Venue','2099-11-04T20:00:00.000Z',1,3)");return await fn(c,drizzle(c,{schema}));}
 finally{await c.close();}
};
test("Neon guest capacity uses a transaction and records its audit atomically",async()=>withDb(async(c,db)=>{
 const a=await registerNeonGuest(db,input);
 assert.ok(a.entryId>0);
 assert.equal((await c.query("SELECT COUNT(*)::int AS count FROM audit_events")).rows[0].count,1);
 assert.equal((await c.query("SELECT email FROM guest_list_entries")).rows[0].email,"guest@example.test");
 await assert.rejects(registerNeonGuest(db,{...input,email:"other@example.test",partySize:2}),e=>e.status===409);
 assert.equal((await c.query("SELECT COUNT(*)::int AS count FROM guest_list_entries")).rows[0].count,1);
}));
test("Neon guest list updates existing registration without taking extra capacity",async()=>withDb(async(c,db)=>{
 const a=await registerNeonGuest(db,input);
 const again=await registerNeonGuest(db,{...input,name:"Updated Guest",partySize:3});
 assert.equal(again.entryId,a.entryId);
 assert.equal((await c.query("SELECT party_size,name FROM guest_list_entries")).rows[0].party_size,3);
 await assert.rejects(registerNeonGuest(db,{...input,partySize:4}),e=>e.status===409);
 assert.equal((await c.query("SELECT COUNT(*)::int AS count FROM guest_list_entries")).rows[0].count,1);
}));
test("Neon guest list rejects closed, unpublished and missing shows",async()=>withDb(async(c,db)=>{
 await c.exec("UPDATE shows SET status='canceled'");
 await assert.rejects(registerNeonGuest(db,input),e=>e.status===404);
 await c.exec("UPDATE shows SET status='scheduled', starts_at='2020-01-01T20:00:00.000Z'");
 await assert.rejects(registerNeonGuest(db,input),e=>e.status===409);
 await assert.rejects(registerNeonGuest(db,{...input,showId:999}),e=>e.status===404);
}));
