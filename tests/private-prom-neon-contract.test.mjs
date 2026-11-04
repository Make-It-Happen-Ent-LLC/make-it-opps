import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import * as schema from '../db/neon-schema.ts';
import { persistNeonInquiry } from '../lib/neon-inquiries.ts';
import { djYsPages } from '../lib/djys-pages.ts';
import { bookingEventType } from '../lib/booking-context.ts';

const migration = readFileSync(new URL('../drizzle/neon/0000_past_molten_man.sql', import.meta.url), 'utf8');
const cases = [
  { key: 'private-parties', query: 'private', kind: 'Private event', referrerPath: '/private-parties' },
  { key: 'proms', query: 'prom', kind: 'Prom / School dance', referrerPath: '/proms' },
];

test('both buyer CTAs persist a full private/prom CRM graph with exact event types, attribution, and idempotent retry', async () => {
  const pg = new PGlite();
  try {
    await pg.exec(migration);
    const db = drizzle(pg, { schema });
    for (const [index, item] of cases.entries()) {
      const href = djYsPages[item.key].ctaHref;
      const params = new URL(href, 'https://local.invalid');
      assert.equal(params.pathname, '/booking');
      assert.equal(bookingEventType(params.searchParams.get('event') || undefined), item.kind);
      const payload = {
        firstName: 'Test', lastName: 'Buyer', email: 'buyer' + index + '@example.test',
        eventType: item.kind, eventDate: '2027-05-01',
        source: 'website', sourcePage: '/booking',
        submissionKey: 'djys-buyer-' + index + '-pglite-2026',
        utmSource: 'utm-fixture-' + index, utmMedium: 'web',
        utmCampaign: 'buyer-funnel', utmContent: item.query,
        referrer: 'https://dj-ys-official.mplsjohnnycage.chatgpt.site' + item.referrerPath,
      };
      const created = await persistNeonInquiry(db, payload);
      assert.equal(created.duplicate, false);
      assert.ok(created.leadId > 0);
      const replay = await persistNeonInquiry(db, { ...payload, firstName: 'Retry Must Not Mutate' });
      assert.deepEqual(replay, { leadId: created.leadId, duplicate: true });
      const [lead] = (await pg.query('SELECT event_type, source_page, submission_key FROM leads WHERE id=$1', [created.leadId])).rows;
      assert.deepEqual(lead, {
        event_type: item.kind, source_page: '/booking', submission_key: payload.submissionKey,
      });
      const touches = (await pg.query('SELECT source,medium,campaign,content,landing_page FROM attribution_touches WHERE lead_id=$1', [created.leadId])).rows;
      assert.deepEqual(touches, [{
        source: payload.utmSource, medium: 'web', campaign: 'buyer-funnel',
        content: item.query, landing_page: '/booking',
      }]);
      const referrer = (await pg.query('SELECT referrer FROM attribution_touches WHERE lead_id=$1', [created.leadId])).rows[0].referrer;
      assert.equal(referrer, payload.referrer);
      const audit = (await pg.query("SELECT action FROM audit_events WHERE entity_type='lead' AND entity_id=$1", [String(created.leadId)])).rows;
      assert.deepEqual(audit, [{ action: 'inquiry.submitted' }]);
      const tasks = (await pg.query('SELECT count(*)::int AS n FROM tasks WHERE lead_id=$1', [created.leadId])).rows;
      assert.equal(tasks[0].n, 1);
    }
    const counts = {};
    for (const table of ['contacts','client_groups','leads','tasks','attribution_touches','audit_events']) {
      counts[table] = (await pg.query('SELECT count(*)::int AS n FROM ' + table)).rows[0].n;
    }
    assert.deepEqual(counts, {
      contacts: 2, client_groups: 2, leads: 2, tasks: 2, attribution_touches: 2, audit_events: 2,
    });
  } finally {
    await pg.close();
  }
});
