import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { guestListRegistrationParams, guestListRegistrationSql } from '../lib/guest-list-registration.ts';

function database() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE shows (id INTEGER PRIMARY KEY, guest_list_enabled INTEGER, status TEXT, starts_at TEXT);
    CREATE TABLE guest_list_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT, show_id INTEGER, name TEXT, email TEXT, phone TEXT,
      party_size INTEGER, status TEXT, created_at TEXT, updated_at TEXT,
      UNIQUE (show_id, email)
    );
    INSERT INTO shows VALUES (1, 1, 'scheduled', '2030-06-01T19:00:00.000Z');
  `);
  return db;
}

function register(db, { email, partySize, capacity = 3, now = '2030-05-01T12:00:00.000Z', ...rest }) {
  return db.prepare(guestListRegistrationSql).get(...guestListRegistrationParams({
    showId: 1,
    name: email,
    email,
    phone: null,
    partySize,
    capacity,
    now,
    ...rest,
  }));
}

test('guest list registration enforces capacity and lets an existing guest resize within it', () => {
  const db = database();
  try {
    const alice = register(db, { email: 'alice@example.com', partySize: 2 });
    assert.ok(alice?.id);
    assert.equal(register(db, { email: 'bob@example.com', partySize: 2 }), undefined);
    assert.equal(register(db, { email: 'alice@example.com', partySize: 3 })?.id, alice.id);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM guest_list_entries').get().count, 1);
  } finally {
    db.close();
  }
});

test('canceled entries do not consume capacity, and a closed show rejects new entries', () => {
  const db = database();
  try {
    db.prepare(`INSERT INTO guest_list_entries (show_id, name, email, party_size, status)
      VALUES (1, 'Canceled', 'canceled@example.com', 12, 'canceled')`).run();
    assert.ok(register(db, { email: 'alice@example.com', partySize: 3 })?.id);
    db.prepare(`UPDATE shows SET guest_list_enabled = 0 WHERE id = 1`).run();
    assert.equal(register(db, { email: 'bob@example.com', partySize: 1, capacity: null }), undefined);
    db.prepare(`UPDATE shows SET guest_list_enabled = 1 WHERE id = 1`).run();
    assert.equal(register(db, { email: 'bob@example.com', partySize: 1, capacity: null, now: '2030-06-02T12:00:00.000Z' }), undefined);
  } finally {
    db.close();
  }
});

test('show start comparisons handle timestamps with different fractional precision', () => {
  const db = database();
  try {
    db.prepare(`UPDATE shows SET starts_at = '2030-06-01T19:00:00Z' WHERE id = 1`).run();
    assert.ok(register(db, { email: 'early@example.com', partySize: 1, now: '2030-06-01T18:59:59.999Z' }));
    assert.equal(register(db, { email: 'at-start@example.com', partySize: 1, now: '2030-06-01T19:00:00.000Z' }), undefined);
    assert.equal(register(db, { email: 'late@example.com', partySize: 1, now: '2030-06-01T19:00:00.500Z' }), undefined);
  } finally {
    db.close();
  }
});
