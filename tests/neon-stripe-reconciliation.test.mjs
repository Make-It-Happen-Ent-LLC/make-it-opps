import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {PGlite} from "@electric-sql/pglite";
import {drizzle} from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import {reconcileNeonStripeCheckout} from "../lib/neon-stripe-reconciliation.ts";
const migration=readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql",import.meta.url),"utf8");
const event={eventId:"evt_test_123",eventType:"checkout.session.completed",sessionId:"cs_test_123",amountTotal:50000,currency:"usd"};
async function withPayment(fn){
 const c=new PGlite();
 try{
  await c.exec(migration);
  await c.exec("INSERT INTO bookings(event_date,total_amount_cents,deposit_amount_cents,balance_due_cents,payment_status) VALUES ('2027-09-01',50000,50000,50000,'deposit_pending')");
  await c.exec("INSERT INTO payment_schedules(booking_id,label,amount_cents,due_at,stripe_session_id) VALUES (1,'Deposit',50000,'2027-09-01','cs_test_123')");
  return await fn(c,drizzle(c,{schema}));
 }finally{await c.close();}
}
test("Stripe success settles Neon payment and booking atomically, duplicate event is safe",async()=>withPayment(async(c,db)=>{
 let r=await reconcileNeonStripeCheckout(db,event);assert.equal(r.status,200);
 assert.equal((await c.query("SELECT status FROM payment_schedules")).rows[0].status,"paid");
 const booking=(await c.query("SELECT balance_due_cents,payment_status FROM bookings")).rows[0];
 assert.equal(booking.balance_due_cents,0);assert.equal(booking.payment_status,"paid");
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
 r=await reconcileNeonStripeCheckout(db,event);assert.equal(r.status,200);
 assert.equal((await c.query("SELECT COUNT(*)::int AS n FROM audit_events")).rows[0].n,1);
}));
test("Stripe mismatched amount and currency never settle the booking",async()=>withPayment(async(c,db)=>{
 const r=await reconcileNeonStripeCheckout(db,{...event,amountTotal:49000});assert.equal(r.status,409);
 const currency=await reconcileNeonStripeCheckout(db,{...event,currency:"eur"});assert.equal(currency.status,409);
 assert.equal((await c.query("SELECT status FROM payment_schedules")).rows[0].status,"pending");
}));
test("Unknown Stripe checkout sessions do not mutate bookings",async()=>withPayment(async(c,db)=>{
 const r=await reconcileNeonStripeCheckout(db,{...event,sessionId:"cs_not_djys"});
 assert.equal(r.status,200);
 assert.equal((await r.json()).ignored,true);
 assert.equal((await c.query("SELECT status FROM payment_schedules")).rows[0].status,"pending");
}));
