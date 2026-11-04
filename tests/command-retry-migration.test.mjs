import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { readMigrationFiles } from 'drizzle-orm/migrator';
const migration = readFileSync('drizzle/0003_command_retry_uniqueness.sql', 'utf8');
const probe = readFileSync('scripts/command-retry-preflight.sql', 'utf8');
function database() { const db = new DatabaseSync(':memory:'); db.exec(readFileSync('drizzle/0000_djys_operating_system.sql', 'utf8')); return db; }
function insert(db, key, actor = 'qa@example.test', action = 'task.create') { db.prepare('INSERT INTO audit_events(actor_email,action,entity_type,data_json) VALUES (?,?,?,?)').run(actor, action, 'task', JSON.stringify(key === null ? {} : { submissionKey: key })); }
test('retry migration supports fresh databases and enforces actor/action-scoped keys', () => {
  const db = database(); try { db.exec(migration); insert(db, 'unique-key'); assert.throws(() => insert(db, 'unique-key'), /UNIQUE/); insert(db, 'unique-key', 'other@example.test'); insert(db, 'unique-key', 'qa@example.test', 'event.create'); insert(db, null); insert(db, null); assert.equal(db.prepare('SELECT COUNT(*) n FROM audit_events').get().n, 5); } finally { db.close(); }
});
test('retry migration preserves compatible populated audit history including unkeyed entries', () => {
  const db = database(); try { insert(db, null); insert(db, null); insert(db, 'old-key'); const before = db.prepare('SELECT * FROM audit_events').all(); assert.deepEqual(db.prepare(probe).all(), []); db.exec(migration); db.exec(migration); assert.deepEqual(db.prepare('SELECT * FROM audit_events').all(), before); } finally { db.close(); }
});
test('duplicate existing retry keys block migration without deleting or merging history', () => {
  const db = database(); try { insert(db, 'duplicate-key'); insert(db, 'duplicate-key'); const before = db.prepare('SELECT * FROM audit_events').all(); const conflicts = db.prepare(probe).all(); assert.equal(conflicts.length, 1); assert.equal(conflicts[0].conflicting_rows, 2); assert.throws(() => db.exec(migration), /UNIQUE/); assert.deepEqual(db.prepare('SELECT * FROM audit_events').all(), before); } finally { db.close(); }
});

test('appended Drizzle metadata retains all historical migrations and exactly one new schema index', () => {
  const journal = JSON.parse(readFileSync('drizzle/meta/_journal.json', 'utf8'));
  assert.deepEqual(journal.entries.map(({ tag }) => tag), ['0000_djys_operating_system', '0001_operating_defaults', '0002_mcp_security', '0003_command_retry_uniqueness']);
  assert.equal(readMigrationFiles({ migrationsFolder: 'drizzle' }).length, 4);
  const before = JSON.parse(readFileSync('drizzle/meta/0002_snapshot.json', 'utf8'));
  const after = JSON.parse(readFileSync('drizzle/meta/0003_snapshot.json', 'utf8'));
  assert.equal(after.prevId, before.id);
  const index = after.tables.audit_events.indexes.audit_command_retry_unique;
  assert.equal(index.isUnique, true);
  assert.equal(index.columns.length, 3, 'the JSON expression is one index term, never comma-split columns');
  delete after.tables.audit_events.indexes.audit_command_retry_unique;
  assert.deepEqual(after.tables, before.tables, 'no table, column, or historical index change');
});
