import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canExportAdminKind,
  canRunAdminCommand,
  canRunPortalCommand,
  canReadPortalFinancials,
  getStaffCapabilities,
  projectAdminSnapshot,
} from '../lib/authorization.ts';
import {
  leadStageForProposalStatus,
  reconcileBookingPaymentState,
} from '../lib/workflow-integrity.ts';

test('staff commands are denied by default and granted by explicit role capability', () => {
  assert.equal(canRunAdminCommand('unknown', 'lead.stage'), false);
  assert.equal(canRunAdminCommand('content', 'lead.stage'), false);
  assert.equal(canRunAdminCommand('sales', 'lead.stage'), true);
  assert.equal(canRunAdminCommand('sales', 'payment.status'), false);
  assert.equal(canRunAdminCommand('operations', 'payment.status'), false);
  assert.equal(canRunAdminCommand('manager', 'payment.status'), true);
  assert.equal(canRunAdminCommand('manager', 'staff.upsert'), false);
  assert.equal(canRunAdminCommand('owner', 'staff.upsert'), true);
  assert.equal(canRunAdminCommand('manager', 'integration.status'), false);
  assert.equal(canRunAdminCommand('owner', 'integration.status'), true);
  assert.equal(canRunAdminCommand('operations', 'portal.revoke'), true);
  assert.equal(canRunAdminCommand('owner', 'made.up'), false);
});

test('exports require the matching data-read capability', () => {
  assert.equal(canExportAdminKind('sales', 'leads'), true);
  assert.equal(canExportAdminKind('sales', 'bookings'), true);
  assert.equal(canExportAdminKind('content', 'leads'), false);
  assert.equal(canExportAdminKind('operations', 'guest-list'), true);
  assert.equal(canExportAdminKind('operations', 'payments'), false);
  assert.equal(canExportAdminKind('manager', 'payments'), true);
});

test('snapshot projection removes data outside the caller role', () => {
  const record = { marker: true };
  const booking = {
    id: 401,
    clientName: 'Avery & Morgan',
    eventType: 'Wedding',
    eventDate: '2026-10-17',
    venue: 'Machine Shop',
    status: 'planning',
    contractStatus: 'signed',
    paymentStatus: 'deposit_paid',
    totalAmountCents: 690_000,
    depositAmountCents: 207_000,
    balanceDueCents: 483_000,
    packageName: 'Full Production Wedding Experience',
    portalCompletion: 68,
  };
  const snapshot = {
    generatedAt: '2026-08-03T00:00:00.000Z',
    storageMode: 'neon',
    metrics: {
      newLeads: 1,
      upcomingEvents: 2,
      openTasks: 3,
      pipelineValue: 4,
      collectedRevenue: 5,
      outstandingBalance: 6,
      responseSlaMinutes: 7,
      portalCompletion: 8,
    },
    leads: [record],
    events: [record],
    tasks: [record],
    bookings: [booking],
    proposals: [record],
    clients: [record],
    packages: [record],
    payments: [record],
    portals: [record],
    shows: [record],
    guestList: [record],
    credentials: [record],
    automations: [record],
    integrations: [record],
    team: [record],
    audit: [record],
  };

  const content = projectAdminSnapshot(snapshot, 'content');
  assert.equal(content.credentials.length, 1);
  assert.equal(content.tasks.length, 1);
  assert.equal(content.leads.length, 0);
  assert.equal(content.payments.length, 0);
  assert.equal(content.team.length, 0);
  assert.equal(content.metrics.pipelineValue, 0);

  const sales = projectAdminSnapshot(snapshot, 'sales');
  assert.equal(sales.leads.length, 1);
  assert.equal(sales.proposals.length, 1);
  assert.equal(sales.payments.length, 0);
  assert.equal(sales.audit.length, 0);
  assert.equal(sales.bookings[0].contractStatus, 'signed');
  assert.equal(sales.bookings[0].packageName, 'Full Production Wedding Experience');
  assert.equal('paymentStatus' in sales.bookings[0], false);
  assert.equal('totalAmountCents' in sales.bookings[0], false);
  assert.equal('depositAmountCents' in sales.bookings[0], false);
  assert.equal('balanceDueCents' in sales.bookings[0], false);

  const operations = projectAdminSnapshot(snapshot, 'operations');
  assert.equal(operations.bookings[0].portalCompletion, 68);
  assert.equal(operations.bookings[0].venue, 'Machine Shop');
  assert.equal('paymentStatus' in operations.bookings[0], false);
  assert.equal('totalAmountCents' in operations.bookings[0], false);
  assert.equal('depositAmountCents' in operations.bookings[0], false);
  assert.equal('balanceDueCents' in operations.bookings[0], false);

  const owner = projectAdminSnapshot(snapshot, 'owner');
  assert.equal(owner.payments.length, 1);
  assert.equal(owner.audit.length, 1);
  assert.equal(owner.metrics.collectedRevenue, 5);
  assert.equal(owner.bookings[0].paymentStatus, 'deposit_paid');
  assert.equal(owner.bookings[0].totalAmountCents, 690_000);
  assert.equal(owner.bookings[0].depositAmountCents, 207_000);
  assert.equal(owner.bookings[0].balanceDueCents, 483_000);

  const manager = projectAdminSnapshot(snapshot, 'manager');
  assert.equal(manager.bookings[0].totalAmountCents, 690_000);
});

test('portal commands honor client-group collaboration roles', () => {
  assert.equal(canRunPortalCommand('client', 'questionnaire.save'), true);
  assert.equal(canRunPortalCommand('planner', 'timeline.status'), true);
  assert.equal(canRunPortalCommand('parent', 'music.add'), true);
  assert.equal(canRunPortalCommand('parent', 'message.send'), true);
  assert.equal(canRunPortalCommand('parent', 'questionnaire.save'), false);
  assert.equal(canRunPortalCommand('parent', 'timeline.status'), false);
  assert.equal(canRunPortalCommand('unknown', 'message.send'), false);
});

test('unknown staff roles receive no capabilities', () => {
  assert.deepEqual(getStaffCapabilities('legacy-admin'), []);
});

test('proposal states map to the matching lead workflow stage', () => {
  assert.equal(leadStageForProposalStatus('draft'), 'proposal_drafting');
  assert.equal(leadStageForProposalStatus('sent'), 'proposal_sent');
  assert.equal(leadStageForProposalStatus('viewed'), 'proposal_viewed');
  assert.equal(leadStageForProposalStatus('accepted'), 'contract_pending');
  assert.equal(leadStageForProposalStatus('declined'), 'declined');
  assert.equal(leadStageForProposalStatus('expired'), 'nurture');
});

test('payment reconciliation derives booking status and remaining balance', () => {
  assert.deepEqual(reconcileBookingPaymentState({
    totalAmountCents: 500_000,
    depositAmountCents: 150_000,
    schedule: [
      { amountCents: 150_000, status: 'paid' },
      { amountCents: 350_000, status: 'pending' },
    ],
  }), { paymentStatus: 'deposit_paid', balanceDueCents: 350_000 });

  assert.deepEqual(reconcileBookingPaymentState({
    totalAmountCents: 500_000,
    depositAmountCents: 150_000,
    schedule: [
      { amountCents: 150_000, status: 'paid' },
      { amountCents: 350_000, status: 'waived' },
    ],
  }), { paymentStatus: 'paid', balanceDueCents: 0 });

  assert.deepEqual(reconcileBookingPaymentState({
    totalAmountCents: 500_000,
    depositAmountCents: 150_000,
    schedule: [{ amountCents: 150_000, status: 'refunded' }],
  }), { paymentStatus: 'refunded', balanceDueCents: 500_000 });
});

test('planner and unknown portal roles cannot read financial fields', () => {
  for (const role of ['planner', 'unknown', '', 'staff']) assert.equal(canReadPortalFinancials(role), false, role);
  for (const role of ['client', 'partner', 'parent']) assert.equal(canReadPortalFinancials(role), true, role);
});
