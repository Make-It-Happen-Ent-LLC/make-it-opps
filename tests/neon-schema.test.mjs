import test from 'node:test';
import assert from 'node:assert/strict';
import { getTableName, isTable } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import * as legacy from './fixtures/schema-baseline.mjs';
import * as neon from '../db/neon-schema.ts';

const tableNames = (schema) => Object.entries(schema).filter(([, value]) => isTable(value)).map(([, table]) => getTableName(table)).sort();

test('Neon schema preserves every DJ YS application table and adds isolated Eve and site editor tables', () => {
  const legacyNames = tableNames(legacy);
  const nativeNames = tableNames(neon);
  const additions = ['eve_session_owners', 'site_editor_documents', 'site_editor_history'];
  assert.deepEqual(nativeNames.filter((name) => !additions.includes(name)), legacyNames);
  for (const name of additions) assert.ok(nativeNames.includes(name));
  assert.equal(nativeNames.length, legacyNames.length + additions.length);
  assert.ok(nativeNames.length >= 30);
});

test('Neon schema preserves legacy columns and adds stable Clerk ownership', () => {
  for (const [name, table] of Object.entries(legacy)) {
    if (!isTable(table)) continue;
    const counterpart = neon[name];
    assert.ok(counterpart && isTable(counterpart), `missing ${name}`);
    const oldNames = Object.values(table).filter((v) => v && typeof v === 'object' && 'name' in v).map((v) => v.name).sort();
    const nextNames = getTableConfig(counterpart).columns.map((c) => c.name);
    for (const name of oldNames) assert.ok(nextNames.includes(name), `${getTableName(table)}.${name} omitted`);
  }
  const staff = getTableConfig(neon.staffMembers);
  const portal = getTableConfig(neon.portalMemberships);
  assert.ok(staff.columns.some((c) => c.name === 'clerk_user_id'));
  assert.ok(portal.columns.some((c) => c.name === 'clerk_user_id'));
  assert.ok(portal.indexes.some((i) => i.config.name === 'portal_group_clerk_subject_unique'));
});

test('Neon driver fails closed when DATABASE_URL is unconfigured', async () => {
  const { getNeonDb } = await import('../db/neon.ts');
  const existing = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  try {
    assert.throws(() => getNeonDb(), /DATABASE_URL.*not configured/);
  } finally {
    if (existing !== undefined) process.env.DATABASE_URL = existing;
  }
});
