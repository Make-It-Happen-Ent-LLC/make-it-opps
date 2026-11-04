import test from 'node:test';
import assert from 'node:assert/strict';
import { isolatedWorker } from './helpers/isolated-worker.mjs';

test('recent activity orders normalized instants before limiting, with deterministic ID ties', async () => {
  const fixture = await isolatedWorker();
  try {
    const insert = fixture.sqlite.prepare('INSERT INTO audit_events(actor_email,action,entity_type,created_at) VALUES (?,?,?,?)');
    const rows = [];
    const add = (action, createdAt) => {
      const result = insert.run(fixture.owner, action, 'fixture', createdAt);
      rows.push({ id: Number(result.lastInsertRowid), action, instant: Date.parse(createdAt.includes('T') ? createdAt : `${createdAt.replace(' ', 'T')}Z`) });
    };
    for (let index = 0; index < 105; index++) add(`earlier-${index}`, `2026-10-09T10:00:${String(index % 60).padStart(2, '0')}.000Z`);
    add('later-sqlite', '2026-10-09 20:00:00');
    add('later-offset', '2026-10-09T15:30:00-05:00');
    add('latest-fraction', '2026-10-09T20:30:00.500Z');
    add('same-instant-later-id', '2026-10-09T15:30:00.500-05:00');
    const response = await fixture.call('/api/admin/snapshot', { email: fixture.owner });
    assert.equal(response.status, 200);
    const expected = rows.sort((a, b) => b.instant - a.instant || b.id - a.id).slice(0, 100).map((row) => row.action);
    assert.deepEqual(response.data.snapshot.audit.map((row) => row.action), expected);
  } finally { fixture.close(); }
});
