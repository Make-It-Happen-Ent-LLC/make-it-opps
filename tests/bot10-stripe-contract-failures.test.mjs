import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/neon-schema.ts";
import { reconcileNeonStripeCheckout } from "../lib/neon-stripe-reconciliation.ts";
import { applyNeonContractEvent } from "../lib/neon-contracts.ts";

const migration = readFileSync(new URL("../drizzle/neon/0000_past_molten_man.sql", import.meta.url), "utf8");
const stripeRoute = readFileSync(new URL("../app/api/webhooks/stripe/route.ts", import.meta.url), "utf8");
const checkout = (eventId, eventType = "checkout.session.completed") => ({
  eventId, eventType, sessionId: "cs_test_bot10", amountTotal: 50000, currency: "usd",
});

async function withFixture(fn) {
  const client = new PGlite();
  try {
    await client.exec(migration);
    await client.exec("INSERT INTO bookings(event_date,total_amount_cents,deposit_amount_cents,balance_due_cents,payment_status,contract_status) VALUES ('2027-09-01',50000,50000,50000,'deposit_pending','not_sent')");
    await client.exec("INSERT INTO payment_schedules(booking_id,label,amount_cents,due_at,stripe_session_id) VALUES (1,'Deposit',50000,'2027-09-01','cs_test_bot10')");
    await client.exec("INSERT INTO contracts(booking_id,provider,external_id,status) VALUES (1,'test','contract_bot10','not_sent')");
    return await fn(client, drizzle(client, { schema }));
  } finally {
    await client.close();
  }
}

async function rows(db, query) { return (await db.query(query)).rows; }
async function auditCount(db, prefix) {
  const { count } = (await db.query("SELECT count(*)::int AS count FROM audit_events WHERE action LIKE $1", [prefix + "%"])).rows[0];
  return count;
}

test("Checkout completed and async success must both be paid before downstream reconciliation", () => {
  // Only the signed HTTP route is entitled to make this trust decision; helper assumes it.
  assert.match(stripeRoute, /checkout\.session\.completed/);
  assert.match(stripeRoute, /checkout\.session\.async_payment_succeeded/);
  assert.match(stripeRoute, /object\.payment_status\s*!==\s*['"]paid['"]/);
  assert.match(stripeRoute, /pending:\s*true/);
  assert.ok(stripeRoute.indexOf("payment_status !== 'paid'") < stripeRoute.indexOf("reconcileNeonStripeCheckout("));
});

test("Async success settles after earlier pending completion; distinct replay/out-of-order successes remain idempotent", async () => withFixture(async (client, db) => {
  // Initial completed+unpaid callback is gated by the signed route (tested above).
  const first = await reconcileNeonStripeCheckout(db, checkout("evt_async_paid", "checkout.session.async_payment_succeeded"));
  assert.equal(first.status, 200);
  assert.equal((await first.json()).reconciled, true);
  for (const event of [checkout("evt_async_paid"), checkout("evt_completed_late"), checkout("evt_async_late", "checkout.session.async_payment_succeeded")]) {
    const replay = await reconcileNeonStripeCheckout(db, event);
    assert.equal(replay.status, 200);
    assert.equal((await replay.json()).duplicate, true);
  }
  assert.equal((await rows(client, "SELECT status FROM payment_schedules"))[0].status, "paid");
  assert.deepEqual((await rows(client, "SELECT balance_due_cents,payment_status FROM bookings"))[0], { balance_due_cents: 0, payment_status: "paid" });
  assert.equal(await auditCount(client, "checkout.session."), 1);
}));

test("Unpaid and mismatched Stripe totals never produce settlement or an audit", async () => withFixture(async (client, db) => {
  for (const wrong of [
    { ...checkout("evt_wrong_amount"), amountTotal: 49999 },
    { ...checkout("evt_wrong_currency"), currency: "eur" },
    { ...checkout("evt_not_number"), amountTotal: "50000" },
  ]) {
    const result = await reconcileNeonStripeCheckout(db, wrong);
    assert.equal(result.status, 409);
  }
  assert.equal((await rows(client, "SELECT status FROM payment_schedules"))[0].status, "pending");
  assert.equal((await rows(client, "SELECT balance_due_cents,payment_status FROM bookings"))[0].balance_due_cents, 50000);
  assert.equal(await auditCount(client, "checkout.session."), 0);
}));

test("Payment already marked refunded refuses late async success or duplicate payment event", async () => withFixture(async (client, db) => {
  await client.exec("UPDATE payment_schedules SET status='refunded' WHERE id=1");
  for (const id of ["evt_old_completed", "evt_old_async_paid"]) {
    const result = await reconcileNeonStripeCheckout(db, checkout(id, id.includes("async") ? "checkout.session.async_payment_succeeded" : "checkout.session.completed"));
    assert.equal(result.status, 409);
  }
  assert.equal((await rows(client, "SELECT status FROM payment_schedules"))[0].status, "refunded");
  assert.equal(await auditCount(client, "checkout.session."), 0);
}));

test("FAIL-CLOSED gate: signed Stripe route must explicitly process refund event types", () => {
  // An ignored refund returning {received:true} would leave a paid booking paid.
  // This is an intentional red regression until an authenticated/refund-matched
  // reconciliation path is implemented (not in Bot 10's tests-only scope).
  assert.ok(/charge\.refunded|refund\.updated|charge\.refund\.updated/.test(stripeRoute),
    "Refund events currently fall through without a persisted refund/reconciliation action");
});

test("Contract sent -> viewed -> signed, duplicated/out-of-order callbacks retain final signed document", async () => withFixture(async (client, db) => {
  const cb = async (status, signedDocumentKey) => {
    const result = await applyNeonContractEvent(db, { externalId: "contract_bot10", status, signedDocumentKey });
    assert.equal(result.status, 200);
    return result.json();
  };
  await cb("sent");
  await cb("viewed");
  await cb("sent");
  await cb("signed", "documents/contract-bot10.pdf");
  await cb("viewed");
  await cb("signed", "documents/should-not-replace.pdf");
  const [contract] = await rows(client, "SELECT status,document_key,signed_at FROM contracts");
  assert.equal(contract.status, "signed");
  assert.equal(contract.document_key, "documents/contract-bot10.pdf");
  assert.ok(contract.signed_at);
  assert.equal((await rows(client, "SELECT contract_status FROM bookings"))[0].contract_status, "signed");
  assert.equal(await auditCount(client, "contract."), 3);
}));

test("Contract handoff audit failure rolls back status and booking; retry then commits exactly once", async () => withFixture(async (client, db) => {
  await client.exec("ALTER TABLE audit_events ADD CONSTRAINT bot10_block_contract_audit CHECK (action <> 'contract.signed')");
  const originalError = console.error;
  let failed;
  try {
    console.error = () => {}; // prevent expected injected DB fault from cluttering CI logs
    failed = await applyNeonContractEvent(db, { externalId: "contract_bot10", status: "signed", signedDocumentKey: "documents/signed.pdf" });
  } finally {
    console.error = originalError;
  }
  assert.equal(failed.status, 500);
  assert.equal((await rows(client, "SELECT status,document_key FROM contracts"))[0].status, "not_sent");
  assert.equal((await rows(client, "SELECT contract_status FROM bookings"))[0].contract_status, "not_sent");
  assert.equal(await auditCount(client, "contract."), 0);
  await client.exec("ALTER TABLE audit_events DROP CONSTRAINT bot10_block_contract_audit");
  const success = await applyNeonContractEvent(db, { externalId: "contract_bot10", status: "signed", signedDocumentKey: "documents/signed.pdf" });
  assert.equal(success.status, 200);
  const replay = await applyNeonContractEvent(db, { externalId: "contract_bot10", status: "signed", signedDocumentKey: "documents/signed.pdf" });
  assert.equal((await replay.json()).duplicate, true);
  assert.equal((await rows(client, "SELECT status,document_key FROM contracts"))[0].document_key, "documents/signed.pdf");
  assert.equal((await rows(client, "SELECT contract_status FROM bookings"))[0].contract_status, "signed");
  assert.equal(await auditCount(client, "contract."), 1);
}));

test("Missing provider contract is retryable after late handoff creation", async () => withFixture(async (client, db) => {
  const event = { externalId: "contract_late_created", status: "signed", signedDocumentKey: "documents/late.pdf" };
  const missing = await applyNeonContractEvent(db, event);
  assert.equal(missing.status, 404);
  assert.equal(await auditCount(client, "contract."), 0);
  await client.exec("INSERT INTO contracts(booking_id,provider,external_id,status) VALUES (1,'test','contract_late_created','sent')");
  assert.equal((await applyNeonContractEvent(db, event)).status, 200);
  assert.equal((await rows(client, "SELECT contract_status FROM bookings"))[0].contract_status, "signed");
  assert.equal(await auditCount(client, "contract."), 1);
}));

test("Signed/declined/expired contracts reject later contradictory transitions", async () => withFixture(async (client, db) => {
  await applyNeonContractEvent(db, { externalId: "contract_bot10", status: "declined" });
  for (const status of ["sent", "viewed", "signed", "expired"]) {
    const r = await applyNeonContractEvent(db, { externalId: "contract_bot10", status });
    assert.equal(r.status, 200);
    assert.equal((await r.json()).duplicate, true);
  }
  assert.equal((await rows(client, "SELECT status FROM contracts"))[0].status, "declined");
  assert.equal((await rows(client, "SELECT contract_status FROM bookings"))[0].contract_status, "declined");
  assert.equal(await auditCount(client, "contract."), 1);
}));

test("Stripe audit persistence failure rolls back payment and booking; retry settles exactly once", async () => withFixture(async (client, db) => {
  await client.exec("ALTER TABLE audit_events ADD CONSTRAINT bot10_block_stripe_audit CHECK (action NOT LIKE 'checkout.session.%')");
  const originalError = console.error;
  let failed;
  try {
    console.error = () => {};
    failed = await reconcileNeonStripeCheckout(db, checkout("evt_retry_after_500"));
  } finally {
    console.error = originalError;
  }
  assert.equal(failed.status, 500);
  assert.equal((await rows(client, "SELECT status FROM payment_schedules"))[0].status, "pending");
  assert.deepEqual((await rows(client, "SELECT payment_status,balance_due_cents FROM bookings"))[0],
    { payment_status: "deposit_pending", balance_due_cents: 50000 });
  assert.equal(await auditCount(client, "checkout.session."), 0);
  await client.exec("ALTER TABLE audit_events DROP CONSTRAINT bot10_block_stripe_audit");
  const successful = await reconcileNeonStripeCheckout(db, checkout("evt_retry_after_500"));
  assert.equal(successful.status, 200);
  const duplicate = await reconcileNeonStripeCheckout(db, checkout("evt_retry_after_500"));
  assert.equal((await duplicate.json()).duplicate, true);
  assert.equal((await rows(client, "SELECT status FROM payment_schedules"))[0].status, "paid");
  assert.equal(await auditCount(client, "checkout.session."), 1);
}));

