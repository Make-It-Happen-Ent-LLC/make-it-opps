import type { BatchItem } from 'drizzle-orm/batch';
import { and, desc, eq, sql, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { getD1Binding, getDb } from '@/db';
import {
  auditEvents,
  automationRuns,
  bookings,
  clientGroups,
  credentials,
  events,
  guestListEntries,
  integrations,
  leadNotes,
  leads,
  packages,
  paymentSchedules,
  portalMemberships,
  proposals,
  shows,
  staffMembers,
  tasks,
} from '@/db/schema';
import { requireAdminApi } from '@/lib/admin-auth';
import { getNeonDb } from '@/db/neon';
import { runNeonAdminCommand } from '@/lib/neon-admin-command';
import { getAdminSnapshot } from '@/lib/admin-data';
import { transitionProposal } from '@/lib/proposal-transition';
import { commandReplay, insertAudited, CommandReplayConflict } from '@/lib/command-replay';
import { isCalendarDate, isTimeZone } from '@/lib/validation';
import { canRunAdminCommand, projectAdminSnapshot, projectAdminCommandResult } from '@/lib/authorization';
import { sendPortalInvite } from '@/lib/email';
import { syncCalendarEvent } from '@/lib/integrations/calendar-sync';
import { reconcileBookingPaymentState } from '@/lib/workflow-integrity';

export const dynamic = 'force-dynamic';

const leadStages = [
  'new', 'reviewing', 'qualified', 'consultation_scheduled', 'consultation_completed',
  'proposal_drafting', 'proposal_sent', 'proposal_viewed', 'accepted', 'contract_pending',
  'deposit_pending', 'confirmed', 'planning', 'final_review', 'completed',
  'review_requested', 'referral_requested', 'nurture', 'waitlisted', 'lost',
  'withdrawn', 'declined', 'duplicate', 'spam', 'canceled', 'rescheduled',
] as const;

const commandSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('lead.stage'), leadId: z.number().int().positive(), stage: z.enum(leadStages), nextActionAt: z.string().nullable().optional() }),
  z.object({ type: z.literal('lead.note'), leadId: z.number().int().positive(), body: z.string().trim().min(1).max(4000) }),
  z.object({ type: z.literal('lead.assign'), leadId: z.number().int().positive(), ownerEmail: z.string().email().nullable(), priority: z.enum(['low', 'normal', 'high', 'urgent']).optional() }),
  z.object({ type: z.literal('event.create'), title: z.string().trim().min(1).max(180), kind: z.string().trim().min(1).max(60), startAt: z.string().datetime(), endAt: z.string().datetime(), timezone: z.string().trim().min(1).max(80).refine(isTimeZone, 'Choose a valid IANA time zone.').default('America/Chicago'), location: z.string().trim().max(240).nullable().optional(), status: z.enum(['tentative', 'hold', 'confirmed', 'blocked']).default('tentative'), leadId: z.number().int().positive().nullable().optional(), bookingId: z.number().int().positive().nullable().optional(), notes: z.string().trim().max(2000).nullable().optional() }),
  z.object({ type: z.literal('event.update'), eventId: z.number().int().positive(), title: z.string().trim().min(1).max(180).optional(), startAt: z.string().datetime().optional(), endAt: z.string().datetime().optional(), location: z.string().trim().max(240).nullable().optional(), status: z.enum(['tentative', 'hold', 'confirmed', 'blocked', 'canceled']).optional(), notes: z.string().trim().max(2000).nullable().optional() }),
  z.object({ type: z.literal('task.create'), title: z.string().trim().min(1).max(180), description: z.string().trim().max(2000).nullable().optional(), priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'), dueAt: z.string().datetime().nullable().optional(), assigneeEmail: z.string().email().nullable().optional(), leadId: z.number().int().positive().nullable().optional(), bookingId: z.number().int().positive().nullable().optional() }),
  z.object({ type: z.literal('task.toggle'), taskId: z.number().int().positive(), complete: z.boolean() }),
  z.object({ type: z.literal('proposal.create'), leadId: z.number().int().positive(), packageId: z.number().int().positive(), expiresAt: z.string().datetime().nullable().optional() }),
  z.object({ type: z.literal('proposal.status'), proposalId: z.number().int().positive(), status: z.enum(['sent', 'expired']) }),
  z.object({ type: z.literal('booking.create'), leadId: z.number().int().positive(), eventDate: z.string().refine(isCalendarDate, 'Choose a valid calendar date.'), venue: z.string().trim().max(240).nullable().optional(), depositAmountCents: z.number().int().nonnegative() }),
  z.object({ type: z.literal('booking.status'), bookingId: z.number().int().positive(), status: z.enum(['planning', 'final_review', 'completed', 'canceled', 'rescheduled']) }),
  z.object({ type: z.literal('payment.status'), paymentId: z.number().int().positive(), status: z.enum(['pending', 'overdue']) }),
  z.object({ type: z.literal('portal.invite'), clientGroupId: z.number().int().positive(), email: z.string().email(), role: z.enum(['client', 'partner', 'planner', 'parent']).default('client') }),
  z.object({ type: z.literal('portal.revoke'), clientGroupId: z.number().int().positive(), email: z.string().email() }),
  z.object({ type: z.literal('show.create'), title: z.string().trim().min(1).max(180), venue: z.string().trim().min(1).max(180), startsAt: z.string().datetime(), endsAt: z.string().datetime().nullable().optional(), ticketUrl: z.string().url().nullable().optional(), guestListEnabled: z.boolean().default(false), guestListCapacity: z.number().int().positive().nullable().optional() }),
  z.object({ type: z.literal('guest.checkin'), entryId: z.number().int().positive(), checkedIn: z.boolean() }),
  z.object({ type: z.literal('credential.status'), credentialId: z.number().int().positive(), evidenceStatus: z.enum(['pending', 'review', 'verified', 'blocked', 'rejected']).optional(), rightsStatus: z.enum(['pending', 'text_only', 'not_applicable', 'approved', 'restricted', 'rejected']).optional(), publicStatus: z.enum(['hidden', 'text_only', 'draft', 'published']).optional() }),
  z.object({ type: z.literal('package.create'), name: z.string().trim().min(1).max(160), audience: z.enum(['wedding', 'corporate', 'live']), description: z.string().trim().min(1).max(1200), baseAmountCents: z.number().int().nonnegative() }),
  z.object({ type: z.literal('automation.retry'), automationId: z.number().int().positive() }),
  z.object({ type: z.literal('integration.status'), key: z.string().trim().min(1).max(80), provider: z.string().trim().min(1).max(120), status: z.enum(['not_configured', 'configured', 'disabled', 'ready_for_secret', 'binding_required', 'not_selected']), lastError: z.string().trim().max(1000).nullable().optional() }),
  z.object({ type: z.literal('staff.upsert'), email: z.string().trim().email().max(200), displayName: z.string().trim().min(1).max(160), role: z.enum(['owner', 'manager', 'sales', 'operations', 'content', 'staff']), clerkUserId: z.string().regex(/^user_[A-Za-z0-9]+$/).optional() }),
  z.object({ type: z.literal('staff.status'), email: z.string().trim().email().max(200), active: z.boolean() }),
]).and(z.object({ submissionKey: z.string().trim().min(12).max(160).optional() }));

export type AdminCommand = z.infer<typeof commandSchema>;

class CommandInputError extends Error {}

const now = () => new Date().toISOString();

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  const parsed = commandSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? 'Invalid command.' }, { status: 400 });
  }

  if (!canRunAdminCommand(auth.role, parsed.data.type)) {
    return Response.json({ error: 'This staff role cannot perform that command.' }, { status: 403 });
  }

  if (process.env.DATABASE_URL) return runNeonAdminCommand(getNeonDb(), auth, parsed.data, new URL(request.url).origin);

  try {
    const db = getDb();
    const command = parsed.data;
    const entityType = command.type.split('.')[0] ?? 'system';
    let entityId: number | string | null = null;
    let result: unknown = null;
    let audited = false;
    const auditQuery = (id: string | number | SQL | null = entityId) => db.insert(auditEvents).values({
      actorEmail: auth.email, action: command.type, entityType,
      entityId: id === null ? sql`CAST(last_insert_rowid() AS TEXT)` : typeof id === 'object' ? id : String(id),
      dataJson: JSON.stringify(command),
    });
    const commit = async <T extends BatchItem<'sqlite'>>(query: T, id: string | number | SQL | null = entityId): Promise<T['_']['result']> => {
      const [rows] = await db.batch([query, auditQuery(id)]);
      audited = true;
      return rows;
    };
    const replay = command.type === 'task.create' ? null : await commandReplay(auth.email, command);
    if (replay) {
      if (!replay.matches) return Response.json({ error: 'Retry key does not match this command.' }, { status: 409 });
      return Response.json({ ok: true, duplicate: true, result: { id: /^\d+$/.test(replay.entityId) ? Number(replay.entityId) : replay.entityId }, snapshot: projectAdminSnapshot(await getAdminSnapshot(), auth.role) });
    }

    const target = command.type.startsWith('lead.') && 'leadId' in command ? { table: leads, column: leads.id, id: command.leadId }
      : command.type === 'task.toggle' ? { table: tasks, column: tasks.id, id: command.taskId }
      : command.type === 'booking.status' ? { table: bookings, column: bookings.id, id: command.bookingId }
      : command.type === 'guest.checkin' ? { table: guestListEntries, column: guestListEntries.id, id: command.entryId }
      : command.type === 'credential.status' ? { table: credentials, column: credentials.id, id: command.credentialId }
      : command.type === 'automation.retry' ? { table: automationRuns, column: automationRuns.id, id: command.automationId } : null;
    if (target && typeof target.id === 'number') {
      const [existing] = await db.select({ id: target.column }).from(target.table).where(eq(target.column, target.id)).limit(1);
      if (!existing) return Response.json({ error: 'Record not found.' }, { status: 404 });
    }


    switch (command.type) {
      case 'lead.stage': {
        entityId = command.leadId;
        await commit(db.update(leads).set({ stage: command.stage, nextActionAt: command.nextActionAt, updatedAt: now() }).where(eq(leads.id, command.leadId)));
        result = { leadId: command.leadId, stage: command.stage };
        break;
      }
      case 'lead.note': {
        entityId = command.leadId;
        const [note] = await commit(db.insert(leadNotes).values({ leadId: command.leadId, authorEmail: auth.email, body: command.body }).returning());
        result = note;
        break;
      }
      case 'lead.assign': {
        entityId = command.leadId;
        await commit(db.update(leads).set({ ownerEmail: command.ownerEmail, ...(command.priority ? { priority: command.priority } : {}), updatedAt: now() }).where(eq(leads.id, command.leadId)));
        result = { leadId: command.leadId };
        break;
      }
      case 'event.create': {
        if (new Date(command.endAt) <= new Date(command.startAt)) return Response.json({ error: 'Event end must be after its start.' }, { status: 400 });
        const [event] = await commit(db.insert(events).values({ title: command.title, kind: command.kind, startAt: command.startAt, endAt: command.endAt, timezone: command.timezone, location: command.location ?? null, status: command.status, leadId: command.leadId ?? null, bookingId: command.bookingId ?? null, notes: command.notes ?? null }).returning());
        entityId = event.id;
        const calendar = await syncCalendarEvent('create', { id: event.id, title: event.title, kind: event.kind, startAt: event.startAt, endAt: event.endAt, timezone: event.timezone, location: event.location, status: event.status, notes: event.notes });
        if (calendar.status === 'synced' && calendar.externalId) await db.update(events).set({ externalCalendarId: calendar.externalId }).where(eq(events.id, event.id));
        result = { event, calendar };
        break;
      }
      case 'event.update': {
        entityId = command.eventId;
        const [existing] = await db.select().from(events).where(eq(events.id, command.eventId)).limit(1);
        if (!existing) throw new CommandInputError('Event not found.');
        if (new Date(command.endAt ?? existing.endAt) <= new Date(command.startAt ?? existing.startAt)) return Response.json({ error: 'Event end must be after its start.' }, { status: 400 });
        const patch = { ...(command.title !== undefined ? { title: command.title } : {}), ...(command.startAt !== undefined ? { startAt: command.startAt } : {}), ...(command.endAt !== undefined ? { endAt: command.endAt } : {}), ...(command.location !== undefined ? { location: command.location } : {}), ...(command.status !== undefined ? { status: command.status } : {}), ...(command.notes !== undefined ? { notes: command.notes } : {}), updatedAt: now() };
        await commit(db.update(events).set(patch).where(eq(events.id, command.eventId)));
        const updated = { ...existing, ...patch };
        const calendar = await syncCalendarEvent('update', { id: updated.id, title: updated.title, kind: updated.kind, startAt: updated.startAt, endAt: updated.endAt, timezone: updated.timezone, location: updated.location, status: updated.status, notes: updated.notes });
        result = { event: updated, calendar };
        break;
      }
      case 'task.create': {
        const replay = await commandReplay(auth.email, command);
        if (replay && !replay.matches) return Response.json({ error: 'Retry key does not match this command.' }, { status: 409 });
        const id = replay ? Number(replay.entityId) : await insertAudited({ table: 'tasks',
          columns: ['title', 'description', 'priority', 'due_at', 'assignee_email', 'lead_id', 'booking_id'],
          values: [command.title, command.description ?? null, command.priority, command.dueAt ?? null, command.assigneeEmail ?? null, command.leadId ?? null, command.bookingId ?? null],
          actor: auth.email, entityType: 'task', command });
        const recovered = id ?? Number((await commandReplay(auth.email, command))?.entityId);
        const [task] = await db.select().from(tasks).where(eq(tasks.id, recovered)).limit(1);
        if (!task) throw new CommandInputError('The saved task could not be loaded.');
        audited = true;
        entityId = task.id;
        result = task;
        break;
      }
      case 'task.toggle': {
        entityId = command.taskId;
        await commit(db.update(tasks).set({ status: command.complete ? 'complete' : 'open', updatedAt: now() }).where(eq(tasks.id, command.taskId)));
        result = { taskId: command.taskId, complete: command.complete };
        break;
      }
      case 'proposal.create': {
        const [lead] = await db.select({ id: leads.id }).from(leads).where(eq(leads.id, command.leadId)).limit(1);
        if (!lead) throw new CommandInputError('Lead not found.');
        const [pkg] = await db.select().from(packages).where(eq(packages.id, command.packageId)).limit(1);
        if (!pkg || !pkg.active || pkg.baseAmountCents <= 0) throw new CommandInputError('Choose an active, priced package before drafting a proposal.');
        const publicToken = crypto.randomUUID().replaceAll('-', '');
        const binding = getD1Binding();
        // The package is the trusted price source. Freeze its name, description,
        // and amount in a line item so later package edits cannot alter the scope.
        await binding.batch([
          binding.prepare(`INSERT INTO proposals (lead_id, package_id, total_amount_cents, expires_at, public_token, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`)
            .bind(command.leadId, pkg.id, pkg.baseAmountCents, command.expiresAt ?? null, publicToken),
          binding.prepare(`INSERT INTO proposal_items (proposal_id, label, description, quantity, unit_amount_cents, sort_order)
            SELECT id, ?, ?, 1, ?, 0 FROM proposals WHERE public_token = ?`)
            .bind(pkg.name, pkg.description, pkg.baseAmountCents, publicToken),
          binding.prepare(`UPDATE leads SET stage = 'proposal_drafting', updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
            .bind(command.leadId),
          binding.prepare(`INSERT INTO audit_events(actor_email, action, entity_type, entity_id, data_json)
            SELECT ?, 'proposal.create', 'proposal', CAST(id AS TEXT), ? FROM proposals WHERE public_token = ?`)
            .bind(auth.email, JSON.stringify(command), publicToken),
        ]);
        audited = true;
        const [proposal] = await db.select().from(proposals).where(eq(proposals.publicToken, publicToken)).limit(1);
        if (!proposal) throw new CommandInputError('Proposal was not available after creation.');
        entityId = proposal.id;
        result = proposal;
        break;
      }
      case 'proposal.status': {
        entityId = command.proposalId;
        const [proposal] = await db.select().from(proposals).where(eq(proposals.id, command.proposalId)).limit(1);
        if (!proposal) throw new CommandInputError('Proposal not found.');
        if (command.status === 'sent' && proposal.status !== 'draft') throw new CommandInputError('Only a draft proposal can be marked sent.');
        if (command.status === 'expired' && !['draft', 'sent', 'viewed'].includes(proposal.status)) throw new CommandInputError('This proposal can no longer be expired.');
        const changed = await transitionProposal({ ...proposal, from: command.status === 'sent' ? ['draft'] : ['draft', 'sent', 'viewed'], to: command.status, actor: auth.email, auditData: command });
        if (!changed) return Response.json({ error: 'The proposal changed before this action. Refresh and try again.' }, { status: 409 });
        audited = true;
        result = { proposalId: command.proposalId, status: command.status };
        break;
      }
      case 'booking.create': {
        const [lead] = await db.select().from(leads).where(eq(leads.id, command.leadId)).limit(1);
        if (!lead) throw new CommandInputError('Lead not found.');
        const [existingBooking] = await db.select({ id: bookings.id }).from(bookings).where(eq(bookings.leadId, lead.id)).limit(1);
        if (existingBooking) return Response.json({ error: 'This lead already has a booking.' }, { status: 409 });
        const [acceptedProposal] = await db.select().from(proposals)
          .where(and(eq(proposals.leadId, lead.id), eq(proposals.status, 'accepted')))
          .orderBy(desc(proposals.acceptedAt), desc(proposals.id)).limit(1);
        if (!acceptedProposal || acceptedProposal.totalAmountCents <= 0) throw new CommandInputError('An accepted, priced proposal is required before booking.');
        if (command.depositAmountCents > acceptedProposal.totalAmountCents) throw new CommandInputError('Deposit cannot exceed the accepted proposal total.');
        const binding = getD1Binding();
        const saved = await binding.batch<{ id: number }>([
          binding.prepare(`INSERT INTO bookings (lead_id, client_group_id, package_id, event_date, venue,
            total_amount_cents, deposit_amount_cents, balance_due_cents, status, contract_status, payment_status)
            SELECT ?, ?, ?, ?, ?, ?, ?, ?, 'planning', 'not_sent', ?
            WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE lead_id = ?) RETURNING id`)
            .bind(lead.id, lead.clientGroupId, acceptedProposal.packageId, command.eventDate, command.venue ?? lead.venue,
              acceptedProposal.totalAmountCents, command.depositAmountCents, acceptedProposal.totalAmountCents,
              command.depositAmountCents > 0 ? 'deposit_pending' : 'not_started', lead.id),
          binding.prepare(`UPDATE leads SET stage = 'contract_pending', updated_at = ? WHERE id = ? AND changes() = 1`).bind(now(), lead.id),
          binding.prepare(`INSERT INTO audit_events (actor_email, action, entity_type, entity_id, data_json)
            SELECT ?, 'booking.create', 'booking', CAST(id AS TEXT), ? FROM bookings WHERE lead_id = ? AND changes() = 1`)
            .bind(auth.email, JSON.stringify(command), lead.id),
        ]);
        if (!saved[0].results.length) return Response.json({ error: 'This lead already has a booking.' }, { status: 409 });
        const [booking] = await db.select().from(bookings).where(eq(bookings.id, Number(saved[0].results[0].id))).limit(1);
        entityId = booking.id;
        audited = true;
        result = booking;
        break;
      }
      case 'booking.status': {
        entityId = command.bookingId;
        await commit(db.update(bookings).set({ status: command.status, updatedAt: now() }).where(eq(bookings.id, command.bookingId)));
        result = { bookingId: command.bookingId, status: command.status };
        break;
      }
      case 'payment.status': {
        entityId = command.paymentId;
        const [payment] = await db.select().from(paymentSchedules).where(eq(paymentSchedules.id, command.paymentId)).limit(1);
        if (!payment) throw new CommandInputError('Payment schedule item not found.');
        if (['paid', 'refunded'].includes(payment.status)) throw new CommandInputError('Settled payments can only change through verified provider reconciliation.');
        const [booking] = await db.select().from(bookings).where(eq(bookings.id, payment.bookingId)).limit(1);
        if (!booking) throw new CommandInputError('Booking not found for this payment schedule item.');
        const schedule = await db.select().from(paymentSchedules).where(eq(paymentSchedules.bookingId, booking.id));
        const projectedSchedule = schedule.map((item) => item.id === payment.id ? { ...item, status: command.status } : item);
        const { paymentStatus, balanceDueCents } = reconcileBookingPaymentState({
          totalAmountCents: booking.totalAmountCents,
          depositAmountCents: booking.depositAmountCents,
          schedule: projectedSchedule,
        });
        const updatedAt = now();
        await db.batch([
          db.update(paymentSchedules).set({ status: command.status, paidAt: null, updatedAt }).where(eq(paymentSchedules.id, command.paymentId)),
          db.update(bookings).set({ paymentStatus, balanceDueCents, updatedAt }).where(eq(bookings.id, booking.id)),
          auditQuery(),
        ]);
        audited = true;
        result = { paymentId: command.paymentId, status: command.status, bookingId: booking.id, paymentStatus, balanceDueCents };
        break;
      }
      case 'portal.invite': {
        const [group] = await db.select().from(clientGroups).where(eq(clientGroups.id, command.clientGroupId)).limit(1);
        if (!group) throw new CommandInputError('Client group not found.');
        const [member] = await commit(db.insert(portalMemberships).values({ clientGroupId: command.clientGroupId, email: command.email.toLowerCase(), role: command.role }).onConflictDoUpdate({ target: [portalMemberships.clientGroupId, portalMemberships.email], set: { role: command.role, status: 'invited', invitedAt: now(), acceptedAt: null, updatedAt: now() } }).returning(), sql`(SELECT CAST(id AS TEXT) FROM portal_memberships WHERE client_group_id = ${command.clientGroupId} AND email = ${command.email.toLowerCase()})`);
        entityId = member.id;
        const portalBase = process.env.PUBLIC_SITE_URL || new URL(request.url).origin;
        const delivery = await sendPortalInvite({ email: member.email, role: member.role, clientName: group.name, portalUrl: `${portalBase}/portal` });
        result = { member, delivery };
        break;
      }
      case 'portal.revoke': {
        const email = command.email.toLowerCase();
        const [membership] = await db.select().from(portalMemberships).where(and(eq(portalMemberships.clientGroupId, command.clientGroupId), eq(portalMemberships.email, email))).limit(1);
        if (!membership) throw new CommandInputError('Portal membership not found.');
        entityId = membership.id;
        await commit(db.update(portalMemberships).set({ status: 'revoked', updatedAt: now() }).where(eq(portalMemberships.id, membership.id)));
        result = { membershipId: membership.id, clientGroupId: command.clientGroupId, email, status: 'revoked' };
        break;
      }
      case 'show.create': {
        if (command.endsAt && new Date(command.endsAt) <= new Date(command.startsAt)) return Response.json({ error: 'Show end must be after its start.' }, { status: 400 });
        const [show] = await commit(db.insert(shows).values({ title: command.title, venue: command.venue, startsAt: command.startsAt, endsAt: command.endsAt ?? null, ticketUrl: command.ticketUrl ?? null, guestListEnabled: command.guestListEnabled ? 1 : 0, guestListCapacity: command.guestListCapacity ?? null }).returning());
        entityId = show.id;
        result = show;
        break;
      }
      case 'guest.checkin': {
        entityId = command.entryId;
        await commit(db.update(guestListEntries).set({ checkedInAt: command.checkedIn ? now() : null, status: command.checkedIn ? 'checked_in' : 'confirmed', updatedAt: now() }).where(eq(guestListEntries.id, command.entryId)));
        result = { entryId: command.entryId, checkedIn: command.checkedIn };
        break;
      }
      case 'credential.status': {
        entityId = command.credentialId;
        if (command.publicStatus === 'published' && (command.evidenceStatus !== 'verified' || command.rightsStatus !== 'approved')) {
          const [existing] = await db.select().from(credentials).where(eq(credentials.id, command.credentialId)).limit(1);
          const evidence = command.evidenceStatus ?? existing?.evidenceStatus;
          const rights = command.rightsStatus ?? existing?.rightsStatus;
          if (evidence !== 'verified' || rights !== 'approved') throw new CommandInputError('Credentials cannot publish until evidence is verified and rights are approved.');
        }
        await commit(db.update(credentials).set({ ...(command.evidenceStatus ? { evidenceStatus: command.evidenceStatus } : {}), ...(command.rightsStatus ? { rightsStatus: command.rightsStatus } : {}), ...(command.publicStatus ? { publicStatus: command.publicStatus } : {}), reviewedBy: auth.email, reviewedAt: now(), updatedAt: now() }).where(eq(credentials.id, command.credentialId)));
        result = { credentialId: command.credentialId };
        break;
      }
      case 'package.create': {
        const [pkg] = await commit(db.insert(packages).values({ name: command.name, audience: command.audience, description: command.description, baseAmountCents: command.baseAmountCents }).returning());
        entityId = pkg.id;
        result = pkg;
        break;
      }
      case 'automation.retry': {
        entityId = command.automationId;
        await commit(db.update(automationRuns).set({ status: 'scheduled', scheduledAt: now(), startedAt: null, completedAt: null, error: null, updatedAt: now() }).where(eq(automationRuns.id, command.automationId)));
        result = { automationId: command.automationId };
        break;
      }
      case 'integration.status': {
        entityId = command.key;
        await commit(db.insert(integrations).values({ key: command.key, provider: command.provider, status: command.status, lastError: command.lastError ?? null }).onConflictDoUpdate({ target: integrations.key, set: { provider: command.provider, status: command.status, lastError: command.lastError ?? null, updatedAt: now() } }));
        result = { key: command.key, status: command.status };
        break;
      }
      case 'staff.upsert': {
        const email = command.email.toLowerCase();
        if (email === auth.email.toLowerCase() && command.role !== 'owner') throw new CommandInputError('The signed-in owner cannot remove their own owner role.');
        const [member] = await commit(db.insert(staffMembers).values({ email, displayName: command.displayName, role: command.role, active: 1 }).onConflictDoUpdate({ target: staffMembers.email, set: { displayName: command.displayName, role: command.role, active: 1, updatedAt: now() } }).returning(), email);
        entityId = member.email;
        result = member;
        break;
      }
      case 'staff.status': {
        const email = command.email.toLowerCase();
        const [existing] = await db.select({ email: staffMembers.email }).from(staffMembers).where(eq(staffMembers.email, email)).limit(1);
        if (!existing) return Response.json({ error: 'Staff member not found.' }, { status: 404 });
        if (email === auth.email.toLowerCase() && !command.active) throw new CommandInputError('The signed-in owner cannot deactivate their own account.');
        await commit(db.update(staffMembers).set({ active: command.active ? 1 : 0, updatedAt: now() }).where(eq(staffMembers.email, email)));
        entityId = email;
        result = { email, active: command.active };
        break;
      }
    }

    if (!audited) throw new Error('Command did not complete its audited transaction.');
    const visibleResult = projectAdminCommandResult(result, command.type, auth.role);
    try { return Response.json({ ok: true, result: visibleResult, snapshot: projectAdminSnapshot(await getAdminSnapshot(), auth.role) }); }
    catch (error) {
      console.error('Saved admin command could not refresh its snapshot', error);
      return Response.json({ ok: true, result: visibleResult, refreshRequired: true });
    }
  } catch (error) {
    if (error instanceof CommandReplayConflict) return Response.json({ error: error.message }, { status: 409 });
    try {
      const replay = await commandReplay(auth.email, parsed.data);
      if (replay) {
        if (!replay.matches) return Response.json({ error: 'Retry key does not match this command.' }, { status: 409 });
        return Response.json({ ok: true, duplicate: true, result: { id: /^\d+$/.test(replay.entityId) ? Number(replay.entityId) : replay.entityId }, snapshot: projectAdminSnapshot(await getAdminSnapshot(), auth.role) });
      }
    } catch { /* Keep a safe error if the data store or required migration is unavailable. */ }
    console.error('Admin command failed', error);
    return Response.json({ error: error instanceof CommandInputError ? error.message : 'The command could not be saved. Please try again.' }, { status: error instanceof CommandInputError ? 400 : 500 });
  }
}
