import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { env } from 'cloudflare:workers';

// Synthetic identities and local SQLite only. Never binds the production database.
export async function isolatedWorker() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');
  for (const migration of ['0000_djys_operating_system.sql', '0001_operating_defaults.sql', '0002_mcp_security.sql', '0003_command_retry_uniqueness.sql']) {
    sqlite.exec(readFileSync(`drizzle/${migration}`, 'utf8'));
  }
  const prepare = (sql, parameters = []) => ({
    bind: (...values) => prepare(sql, values),
    async all() {
      const results = sqlite.prepare(sql).all(...parameters);
      const meta = sqlite.prepare('SELECT changes() AS changes, last_insert_rowid() AS last_row_id').get();
      return { success: true, results, meta };
    },
    async raw() { const statement = sqlite.prepare(sql); statement.setReturnArrays(true); return statement.all(...parameters); },
    async first(column) { const row = sqlite.prepare(sql).get(...parameters); return column ? row?.[column] ?? null : row ?? null; },
    async run() { return this.all(); },
  });
  const binding = {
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
  env.DB = binding;
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw Error('External traffic is disabled in the isolated QA fixture.'); };
  const savedVariables = {};
  for (const key of ['ADMIN_EMAILS', 'RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'INQUIRY_NOTIFICATION_EMAIL', 'CONTRACT_WEBHOOK_URL', 'CONTRACT_WEBHOOK_SECRET', 'GOOGLE_CALENDAR_WEBHOOK_URL']) {
    savedVariables[key] = process.env[key]; delete process.env[key];
  }
  const { default: worker } = await import('../../dist/server/index.js');
  const owner = 'workflow-owner@example.test';
  sqlite.prepare('INSERT INTO staff_members(email,display_name,role,active) VALUES (?,?,?,1)').run(owner, 'QA Owner', 'owner');
  async function call(path, { email, body } = {}) {
    const response = await worker.fetch(new Request(`https://fixture.chatgpt.site${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { ...(email ? { 'oai-authenticated-user-email': email } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }), { DB: binding, ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
    const content = await response.text();
    let data;
    try { data = JSON.parse(content); } catch { data = content; }
    return { status: response.status, data, headers: response.headers };
  }
  const command = (body) => call('/api/admin/command', { email: owner, body });
  let fixtureNumber = 0;
  async function proposalFixture() {
    fixtureNumber += 1;
    const email = `workflow-client-${fixtureNumber}@example.test`;
    const inquiry = await call('/api/inquiries', { body: { firstName: 'Synthetic', lastName: 'Client', email, eventType: 'Wedding', eventDate: '2027-06-12', submissionKey: `workflow-regression-${fixtureNumber}`, consent: true } });
    if (inquiry.status !== 201) throw Error(JSON.stringify(inquiry));
    const pkg = await command({ type: 'package.create', name: 'Synthetic package', audience: 'wedding', description: 'Isolated regression fixture.', baseAmountCents: 123456 });
    const created = await command({ type: 'proposal.create', leadId: inquiry.data.leadId, packageId: pkg.data.result.id });
    return { proposal: created.data.result, leadId: inquiry.data.leadId, email };
  }
  function close() {
    delete env.DB;
    globalThis.fetch = savedFetch;
    for (const [key, value] of Object.entries(savedVariables)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
    sqlite.close();
  }
  return { sqlite, binding, env, call, command, proposalFixture, close, owner };
}
