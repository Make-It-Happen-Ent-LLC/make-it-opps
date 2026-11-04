import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { env } from 'cloudflare:workers';

// Runs the real built Worker against an isolated SQLite-backed D1 adapter.
// No production binding, credential, email recipient or network access is used.
function localD1(sqlite) {
  const prepare = (sql, parameters = []) => ({
    bind: (...values) => prepare(sql, values),
    async all() { return { success: true, results: sqlite.prepare(sql).all(...parameters), meta: {} }; },
    async raw() { const statement = sqlite.prepare(sql); statement.setReturnArrays(true); return statement.all(...parameters); },
    async first(column) { const row = sqlite.prepare(sql).get(...parameters); return column ? row?.[column] ?? null : row ?? null; },
    async run() { const result = sqlite.prepare(sql).run(...parameters); return { success: true, results: [], meta: { changes: result.changes, last_row_id: result.lastInsertRowid } }; },
  });
  return {
    prepare,
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.all());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    },
  };
}

test('built inquiry flow validates, persists its complete CRM graph and retries without duplication', async () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync('drizzle/0000_djys_operating_system.sql', 'utf8'));
  const binding = localD1(sqlite);
  env.DB = binding;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('External network calls are disabled in this test.'); };
  const savedVariables = {};
  for (const name of ['RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'INQUIRY_NOTIFICATION_EMAIL']) {
    savedVariables[name] = process.env[name]; delete process.env[name];
  }
  try {
    const { default: worker } = await import('../dist/server/index.js');
    const request = async (payload) => worker.fetch(new Request('http://localhost/api/inquiries', {
      method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.1' }, body: JSON.stringify(payload),
    }), { DB: binding, ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
    const payload = { firstName: 'Test', lastName: 'Guest', email: 'qa@example.test', eventType: 'Corporate event', eventDate: '2027-06-10', venue: 'Fixture venue', guestCount: 150, submissionKey: 'local-fixture-inquiry-0001', consent: true };
    const invalid = await request({ ...payload, consent: false });
    assert.equal(invalid.status, 400);
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM leads').get().n, 0);
    const created = await request(payload);
    const result = await created.json();
    assert.equal(created.status, 201, JSON.stringify(result));
    assert.equal(result.emailStatus, 'disabled');
    assert.ok(result.leadId);
    for (const table of ['contacts', 'client_groups', 'leads', 'tasks', 'attribution_touches']) {
      assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM ${table}`).get().n, 1, table);
    }
    const lead = sqlite.prepare('SELECT * FROM leads').get();
    assert.equal(lead.priority, 'high');
    assert.equal(lead.event_type, 'Corporate event');
    assert.equal(lead.guest_count, 150);
    assert.equal(sqlite.prepare("SELECT count(*) AS n FROM audit_events WHERE action='inquiry.submitted'").get().n, 1);
    sqlite.exec("CREATE TRIGGER reject_fixture_lead BEFORE INSERT ON leads WHEN NEW.submission_key = 'local-fixture-inquiry-fail' BEGIN SELECT RAISE(ABORT, 'fixture failure'); END");
    const failed = await request({ ...payload, email: 'rollback@example.test', submissionKey: 'local-fixture-inquiry-fail' });
    assert.equal(failed.status, 500);
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM contacts').get().n, 1, 'failed batch rolls back the new contact');
    assert.equal(sqlite.prepare('SELECT count(*) AS n FROM client_groups').get().n, 1, 'failed batch rolls back the new group');
    for (const path of ['/api/admin/snapshot', '/api/portal/snapshot', '/api/admin/assets']) {
      const protectedResponse = await worker.fetch(new Request(`https://fixture.chatgpt.site${path}`),
        { DB: binding, ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
      assert.equal(protectedResponse.status, 401, `${path} rejects anonymous callers through the Sites auth branch`);
    }
    const repeated = await request(payload);
    assert.equal(repeated.status, 200);
    assert.equal((await repeated.json()).duplicate, true);
    for (const table of ['contacts', 'client_groups', 'leads', 'tasks', 'attribution_touches']) {
      assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM ${table}`).get().n, 1, `${table} after retry`);
    }
  } finally {
    globalThis.fetch = originalFetch;
    for (const [name, value] of Object.entries(savedVariables)) { if (value === undefined) delete process.env[name]; else process.env[name] = value; }
    delete env.DB;
    sqlite.close();
  }
});
