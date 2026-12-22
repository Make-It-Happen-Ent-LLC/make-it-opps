import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../db/neon-schema.ts";
import { runNeonAdminCommand } from "../lib/neon-admin-command.ts";
import { reconcileNeonStripeCheckout } from "../lib/neon-stripe-reconciliation.ts";
import { applyNeonContractEvent } from "../lib/neon-contracts.ts";
import { runNeonAutomationChecks } from "../lib/neon-automations.ts";
import { matchesSecret } from "../lib/secret-compare.ts";

const owner={email:"owner@example.test",role:"owner"};
const origin="https://preview.example.test";
const dueAt="2020-01-01T00:00:00.000Z";
async function fixture(fn) {
  const client=new PGlite(),db=drizzle(client,{schema});
  try {
    await migrate(db,{migrationsFolder:"./drizzle/neon"});
    await client.exec("INSERT INTO client_groups(name,event_type) VALUES ('Fixture','Wedding'); INSERT INTO bookings(client_group_id,event_date,total_amount_cents,deposit_amount_cents,balance_due_cents) VALUES (1,'2027-01-01',10000,5000,10000),(1,'2027-02-01',10000,5000,10000)");
    return await fn(client,db);
  } finally {await client.close();}
}
test("registered migrations apply; provider references are unique and orphan booking references fail",()=>fixture(async(c)=>{
  const table=await c.query("SELECT count(*)::integer AS count FROM information_schema.tables WHERE table_schema='public'");
  assert.equal(table.rows[0].count,36);
  assert.equal((await c.query("SELECT count(*)::integer AS count FROM drizzle.__drizzle_migrations")).rows[0].count,4);
  await c.exec("INSERT INTO payment_schedules(booking_id,label,amount_cents,due_at,stripe_session_id) VALUES (1,'First',5000,'2027-01-01','cs_test_first')");
  await assert.rejects(c.exec("INSERT INTO payment_schedules(booking_id,label,amount_cents,due_at,stripe_session_id) VALUES (2,'Duplicate',5000,'2027-01-01','cs_test_first')"),/duplicate|unique/i);
  await c.exec("INSERT INTO contracts(booking_id,external_id) VALUES (1,'envelope-1')");
  await assert.rejects(c.exec("INSERT INTO contracts(booking_id,external_id) VALUES (2,'envelope-1')"),/duplicate|unique/i);
  await assert.rejects(c.exec("INSERT INTO tasks(title,booking_id) VALUES ('Orphan',999)"),/foreign key/i);
  await assert.rejects(c.exec("INSERT INTO events(kind,title,start_at,end_at,booking_id) VALUES ('hold','Orphan','2027-01-01','2027-01-02',999)"),/foreign key/i);
}));
test("finance controls enforce roles, total ceiling, linked immutability, and verified webhook reconciliation",()=>fixture(async(c,db)=>{
  const cmd=(v,actor=owner)=>runNeonAdminCommand(db,actor,v,origin);
  const payment={type:"payment.upsert",bookingId:1,label:"Deposit",amountCents:5000,dueAt,stripeSessionId:"cs_test_booking1"};
  assert.equal((await cmd(payment,{role:"sales",email:"sales@example.test"})).status,403);
  assert.equal((await cmd({...payment,submissionKey:"payment-create-0001"})).status,200);
  assert.equal((await (await cmd({...payment,submissionKey:"payment-create-0001"})).json()).duplicate,true);
  assert.equal((await cmd({...payment,bookingId:2})).status,409);
  assert.equal((await cmd({...payment,amountCents:6000,stripeSessionId:"cs_test_another"})).status,409);
  assert.equal((await cmd({...payment,paymentId:1,amountCents:4999})).status,409);
  const event={eventId:"evt_1",eventType:"checkout.session.completed",sessionId:"cs_test_booking1",amountTotal:5000,currency:"usd"};
  assert.equal((await reconcileNeonStripeCheckout(db,event)).status,200);
  assert.equal((await c.query("SELECT status FROM payment_schedules WHERE id=1")).rows[0].status,"paid");
  assert.equal((await c.query("SELECT balance_due_cents FROM bookings WHERE id=1")).rows[0].balance_due_cents,5000);
  assert.equal((await cmd({...payment,paymentId:1})).status,409);
  const contract={type:"contract.upsert",bookingId:1,provider:"Fixture",externalId:"envelope-1",signerName:"Client",signerEmail:"client@example.test"};
  assert.equal((await cmd(contract,{role:"operations",email:"ops@example.test"})).status,403);
  assert.equal((await cmd(contract)).status,200);
  assert.equal((await cmd({...contract,bookingId:2})).status,409);
  assert.equal((await applyNeonContractEvent(db,{externalId:contract.externalId,status:"signed"})).status,200);
  assert.equal((await c.query("SELECT contract_status FROM bookings WHERE id=1")).rows[0].contract_status,"signed");
  assert.equal((await cmd({...contract,contractId:1})).status,409);
}));
test("database operational checks perform changes, preserve audit, and are idempotent",()=>fixture(async(c,db)=>{
  await c.exec("INSERT INTO leads(event_type,stage,next_action_at) VALUES ('Wedding','new','2020-01-01T00:00:00Z'); INSERT INTO proposals(status,public_token,expires_at) VALUES ('sent','fixture-token','2020-01-01T00:00:00Z'); INSERT INTO payment_schedules(booking_id,label,amount_cents,due_at) VALUES (1,'Deposit',5000,'2020-01-01T00:00:00Z')");
  assert.deepEqual(await runNeonAutomationChecks(db,"2026-12-21T00:00:00.000Z"),{completed:3});
  assert.deepEqual(await runNeonAutomationChecks(db,"2026-12-21T00:00:00.000Z"),{completed:0});
  assert.equal((await c.query("SELECT count(*)::integer AS n FROM automation_runs")).rows[0].n,3);
  assert.equal((await c.query("SELECT count(*)::integer AS n FROM audit_events")).rows[0].n,3);
  assert.equal((await c.query("SELECT status FROM proposals")).rows[0].status,"expired");
  assert.equal((await c.query("SELECT status FROM payment_schedules")).rows[0].status,"overdue");
  const run={type:"automation.run",submissionKey:"automation-run-0001"};
  const first=await runNeonAdminCommand(db,owner,run,origin);
  assert.equal(first.status,200);
  assert.deepEqual((await first.json()).result,{completed:0});
  const again=await runNeonAdminCommand(db,owner,run,origin);
  assert.equal((await again.json()).duplicate,true);
  assert.equal((await c.query("SELECT count(*)::integer AS n FROM audit_events WHERE action='automation.run'")).rows[0].n,1);
}));
test("secret comparison rejects empty and incorrect values",()=>{
  assert.equal(matchesSecret("secret","secret"),true);
  assert.equal(matchesSecret("bad","secret"),false);
  assert.equal(matchesSecret(null,"secret"),false);
  assert.equal(matchesSecret("secret",undefined),false);
});

import { missingProductionConfig } from "../scripts/check-production-env.mjs";
test("production build configuration gate detects missing or short required secrets without echoing them",()=>{
 const valid={DATABASE_URL:"fixture",NEON_AUTH_BASE_URL:"https://auth.example.test/auth",DJYS_BOOTSTRAP_OWNER_SUBJECT:"fixture_owner",RATE_LIMIT_SALT:"a".repeat(32),NEON_AUTH_COOKIE_SECRET:"b".repeat(32),PUBLIC_SITE_URL:"https://example.test",RESEND_API_KEY:"fixture",RESEND_FROM_EMAIL:"from@example.test"};
 assert.deepEqual(missingProductionConfig(valid),[]);
 assert.ok(missingProductionConfig({...valid,RATE_LIMIT_SALT:"short"}).some(issue=>issue.startsWith("RATE_LIMIT_SALT")));
 assert.ok(missingProductionConfig({...valid,PUBLIC_SITE_URL:"http://example.test"}).some(issue=>issue.startsWith("PUBLIC_SITE_URL")));
 assert.ok(missingProductionConfig({...valid,NEON_AUTH_COOKIE_SECRET:undefined,RESEND_API_KEY:undefined}).includes("Email delivery (Resend or authenticated SMTP)"));
});
