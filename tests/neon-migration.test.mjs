import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const migration = readFileSync(new URL('../drizzle/neon/0000_past_molten_man.sql', import.meta.url), 'utf8');
const eveOwnersMigration = readFileSync(new URL('../drizzle/neon/0001_eve_session_owners.sql', import.meta.url), 'utf8');
const journal = JSON.parse(readFileSync(new URL('../drizzle/neon/meta/_journal.json', import.meta.url), 'utf8'));

async function bootstrap(db) {
  await db.exec(migration);
  await db.exec(eveOwnersMigration);
}

test('Drizzle journal includes ordered 0000 + 0001 migrations', () => {
  assert.deepEqual(journal.entries.map(({ idx, tag }) => [idx, tag]), [[0, '0000_past_molten_man'], [1, '0001_eve_session_owners']]);
});

test('Clean Neon bootstrap applies 0000 + journaled 0001 and creates all 33 tables', async () => {
  const db = new PGlite();
  try {
    await bootstrap(db);
    const tableCount = await db.query("SELECT COUNT(*)::integer AS count FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'");
    assert.equal(tableCount.rows[0].count, 33);
    const eveOwnerTable = await db.query("SELECT COUNT(*)::integer AS count FROM information_schema.tables WHERE table_schema='public' AND table_name='eve_session_owners'");
    assert.equal(eveOwnerTable.rows[0].count, 1);
    await db.query("INSERT INTO contacts(first_name,email) VALUES ($1, $2)", ['Test', 'pg-check@example.test']);
    const contacts = await db.query("SELECT created_at, updated_at FROM contacts WHERE email = $1", ['pg-check@example.test']);
    assert.match(contacts.rows[0].created_at, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  } finally {
    await db.close();
  }
});

test('Neon enforces staff subject uniqueness and group-specific portal subjects', async () => {
  const db = new PGlite();
  try {
    await bootstrap(db);
    await db.exec("INSERT INTO staff_members(email,display_name,clerk_user_id) VALUES ('one@example.test','One','user_123')");
    await assert.rejects(db.exec("INSERT INTO staff_members(email,display_name,clerk_user_id) VALUES ('two@example.test','Two','user_123')"), /unique|duplicate/i);
    await db.exec("INSERT INTO client_groups(name,event_type) VALUES ('One','Wedding'),('Two','Private event')");
    await db.exec("INSERT INTO portal_memberships(client_group_id,email,clerk_user_id) VALUES (1,'a@example.test','user_123'),(2,'a@example.test','user_123')");
    await assert.rejects(db.exec("INSERT INTO portal_memberships(client_group_id,email,clerk_user_id) VALUES (1,'c@example.test','user_123')"), /unique|duplicate/i);
  } finally {
    await db.close();
  }
});

test('Neon audit retry key enforces per-actor idempotency', async () => {
  const db = new PGlite();
  try {
    await bootstrap(db);
    await db.query("INSERT INTO audit_events(actor_email,action,entity_type,data_json) VALUES ($1,$2,$3,$4)", ['staff@example.test','booking.create','booking',JSON.stringify({submissionKey:'test-key-0001'})]);
    await assert.rejects(db.query("INSERT INTO audit_events(actor_email,action,entity_type,data_json) VALUES ($1,$2,$3,$4)", ['staff@example.test','booking.create','booking',JSON.stringify({submissionKey:'test-key-0001'})]), /unique|duplicate/i);
    await db.query("INSERT INTO audit_events(actor_email,action,entity_type,data_json) VALUES ($1,$2,$3,$4)", ['other@example.test','booking.create','booking',JSON.stringify({submissionKey:'test-key-0001'})]);
  } finally {
    await db.close();
  }
});
