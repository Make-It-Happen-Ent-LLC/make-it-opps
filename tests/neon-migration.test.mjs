import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const migration = readFileSync(new URL('../drizzle/neon/0000_past_molten_man.sql', import.meta.url), 'utf8');

test('Neon migration creates all 32 tables in actual PostgreSQL and can write records', async () => {
  const db = new PGlite();
  try {
    await db.exec(migration);
    const tableCount = await db.query("SELECT COUNT(*)::integer AS count FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'");
    assert.equal(tableCount.rows[0].count, 32);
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
    await db.exec(migration);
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
    await db.exec(migration);
    await db.query("INSERT INTO audit_events(actor_email,action,entity_type,data_json) VALUES ($1,$2,$3,$4)", ['staff@example.test','booking.create','booking',JSON.stringify({submissionKey:'test-key-0001'})]);
    await assert.rejects(db.query("INSERT INTO audit_events(actor_email,action,entity_type,data_json) VALUES ($1,$2,$3,$4)", ['staff@example.test','booking.create','booking',JSON.stringify({submissionKey:'test-key-0001'})]), /unique|duplicate/i);
    await db.query("INSERT INTO audit_events(actor_email,action,entity_type,data_json) VALUES ($1,$2,$3,$4)", ['other@example.test','booking.create','booking',JSON.stringify({submissionKey:'test-key-0001'})]);
  } finally {
    await db.close();
  }
});
