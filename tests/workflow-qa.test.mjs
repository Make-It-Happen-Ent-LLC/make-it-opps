import test from 'node:test';
import assert from 'node:assert/strict';
import { isolatedWorker } from './helpers/isolated-worker.mjs';

test('draft and explicitly expired proposals cannot be accepted through their public token', async () => {
  const fixture = await isolatedWorker();
  try {
    for (const status of ['draft', 'expired']) {
      const { proposal } = await fixture.proposalFixture();
      if (status === 'expired') await fixture.command({ type: 'proposal.status', proposalId: proposal.id, status });
      const response = await fixture.call('/api/proposals/respond', { body: { token: proposal.publicToken, action: 'accept' } });
      assert.equal(response.status, 409, `${status}: ${JSON.stringify(response.data)}`);
      assert.equal(fixture.sqlite.prepare('SELECT status FROM proposals WHERE id=?').get(proposal.id).status, status);
    }
  } finally { fixture.close(); }
});

test('event updates validate the resulting time range before persisting either endpoint', async () => {
  const fixture = await isolatedWorker();
  try {
    const created = await fixture.command({ type: 'event.create', title: 'Synthetic event', kind: 'hold', startAt: '2027-06-12T18:00:00Z', endAt: '2027-06-12T20:00:00Z' });
    assert.equal(created.status, 200);
    const eventId = created.data.result.event.id;
    for (const patch of [{ startAt: '2027-06-12T21:00:00Z' }, { endAt: '2027-06-12T17:00:00Z' }]) {
      const changed = await fixture.command({ type: 'event.update', eventId, ...patch });
      assert.equal(changed.status, 400, JSON.stringify(changed.data));
      const stored = fixture.sqlite.prepare('SELECT start_at, end_at FROM events WHERE id=?').get(eventId);
      assert.equal(stored.start_at, '2027-06-12T18:00:00Z');
      assert.equal(stored.end_at, '2027-06-12T20:00:00Z');
    }
  } finally { fixture.close(); }
});

test('proposal expiration displays the exact business-zone deadline regardless of server timezone', async () => {
  const fixture = await isolatedWorker();
  const previousZone = process.env.TZ;
  try {
    const { proposal } = await fixture.proposalFixture();
    fixture.sqlite.prepare('UPDATE proposals SET status=?, expires_at=? WHERE id=?').run('sent', '2027-08-15T04:00:00Z', proposal.id);
    for (const zone of ['UTC', 'America/Chicago']) {
      process.env.TZ = zone;
      const response = await fixture.call(`/proposal/${proposal.publicToken}`);
      assert.equal(response.status, 200);
      assert.match(response.data, /Expires August 14, 2027 at 11:00 PM CDT/, zone);
    }
  } finally {
    if (previousZone === undefined) delete process.env.TZ; else process.env.TZ = previousZone;
    fixture.close();
  }
});

test('saved internal lead notes remain readable only in the authorized CRM snapshot and on their lead', async () => {
  const fixture = await isolatedWorker();
  try {
    const first = await fixture.proposalFixture();
    const second = await fixture.proposalFixture();
    const saved = await fixture.command({ type: 'lead.note', leadId: first.leadId, body: 'Synthetic planning note for this lead only.' });
    assert.equal(saved.status, 200);
    const response = await fixture.call('/api/admin/snapshot', { email: fixture.owner });
    const own = response.data.snapshot.leads.find((lead) => lead.id === first.leadId);
    assert.equal(own.internalNotes?.[0]?.body, 'Synthetic planning note for this lead only.');
    assert.equal(own.internalNotes[0].authorEmail, fixture.owner);
    assert.ok(own.internalNotes[0].createdAt);
    assert.deepEqual(response.data.snapshot.leads.find((lead) => lead.id === second.leadId).internalNotes, []);
    for (const role of ['sales', 'operations', 'content', 'staff']) {
      const email = `${role}-note-reader@example.test`;
      fixture.sqlite.prepare('INSERT INTO staff_members(email,display_name,role) VALUES (?,?,?)').run(email, role, role);
      const projected = await fixture.call('/api/admin/snapshot', { email });
      assert.equal(projected.status, 200);
      assert.equal(JSON.stringify(projected.data).includes('Synthetic planning note for this lead only.'), role === 'sales', role);
    }
  } finally { fixture.close(); }
});

test('accepted proposal converts once, returns its existing-booking link, and retains sales financial projection', async () => {
  const fixture = await isolatedWorker();
  try {
    const { proposal, leadId, email } = await fixture.proposalFixture();
    await fixture.command({ type: 'lead.note', leadId, body: 'CRM-only note never exposed in the portal.' });
    await fixture.command({ type: 'proposal.status', proposalId: proposal.id, status: 'sent' });
    assert.equal((await fixture.call('/api/proposals/respond', { body: { token: proposal.publicToken, action: 'accept' } })).status, 200);
    for (const patch of [{ eventDate: '2027-99-99', depositAmountCents: 10000 }, { eventDate: '2027-09-01', depositAmountCents: 123457 }]) {
      const invalid = await fixture.command({ type: 'booking.create', leadId, ...patch });
      assert.equal(invalid.status, 400);
      assert.equal(fixture.sqlite.prepare('SELECT COUNT(*) n FROM bookings').get().n, 0);
    }
    const salesEmail = 'booking-sales@example.test';
    fixture.sqlite.prepare('INSERT INTO staff_members(email,display_name,role) VALUES (?,?,?)').run(salesEmail, 'Sales fixture', 'sales');
    const command = { type: 'booking.create', leadId, eventDate: '2027-09-01', depositAmountCents: 12345 };
    const created = await fixture.call('/api/admin/command', { email: salesEmail, body: command });
    assert.equal(created.status, 200);
    const bookingId = created.data.result.id;
    for (const field of ['totalAmountCents', 'depositAmountCents', 'balanceDueCents', 'paymentStatus']) assert.equal(created.data.result[field], undefined);
    assert.equal(created.data.snapshot.proposals.find((entry) => entry.id === proposal.id).bookingId, bookingId);
    const reloaded = await fixture.call('/api/admin/snapshot', { email: fixture.owner });
    assert.equal(reloaded.data.snapshot.proposals.find((entry) => entry.id === proposal.id).bookingId, bookingId);
    assert.equal((await fixture.command(command)).status, 409);
    assert.equal(fixture.sqlite.prepare('SELECT COUNT(*) n FROM bookings').get().n, 1);
    const stored = fixture.sqlite.prepare('SELECT client_group_id FROM bookings WHERE id=?').get(bookingId);
    fixture.sqlite.prepare("INSERT INTO portal_memberships(client_group_id,email,role,status) VALUES (?,?,'client','accepted')").run(stored.client_group_id, email);
    const portal = await fixture.call('/api/portal/snapshot', { email });
    assert.equal(portal.status, 200);
    assert.ok(portal.data.snapshot.bookings.some((entry) => entry.id === bookingId));
    assert.equal(JSON.stringify(portal.data).includes('CRM-only note never exposed in the portal.'), false);
    fixture.sqlite.prepare('UPDATE bookings SET lead_id=NULL WHERE id=?').run(bookingId);
    fixture.sqlite.prepare('UPDATE proposals SET lead_id=NULL WHERE id=?').run(proposal.id);
    const unlinked = await fixture.call('/api/admin/snapshot', { email: fixture.owner });
    assert.equal(unlinked.data.snapshot.proposals.find((entry) => entry.id === proposal.id).bookingId, null, 'unlinked historical records must not be associated merely because both lead IDs are null');
  } finally { fixture.close(); }
});
