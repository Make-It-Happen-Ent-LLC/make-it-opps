import { z } from 'zod';
import { requireAdminApi } from '@/lib/admin-auth';
import { getNeonDb } from '@/db/neon';
import { runNeonAdminCommand } from '@/lib/neon-admin-command';
import { isCalendarDate, isTimeZone } from '@/lib/validation';
import { canRunAdminCommand } from '@/lib/authorization';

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
  z.object({ type: z.literal('payment.upsert'), bookingId: z.number().int().positive(), paymentId: z.number().int().positive().optional(), label: z.string().trim().min(1).max(180), amountCents: z.number().int().positive().max(2147483647), dueAt: z.string().datetime(), stripeSessionId: z.string().trim().regex(/^cs_(test|live)_[A-Za-z0-9_]+$/).max(240).optional() }),
  z.object({ type: z.literal('contract.upsert'), bookingId: z.number().int().positive(), contractId: z.number().int().positive().optional(), provider: z.string().trim().min(1).max(120), externalId: z.string().trim().min(1).max(240), signerName: z.string().trim().min(1).max(160), signerEmail: z.string().trim().email().max(200) }),
  z.object({ type: z.literal('payment.status'), paymentId: z.number().int().positive(), status: z.enum(['pending', 'overdue']) }),
  z.object({ type: z.literal('portal.invite'), clientGroupId: z.number().int().positive(), email: z.string().email(), role: z.enum(['client', 'partner', 'planner', 'parent']).default('client') }),
  z.object({ type: z.literal('portal.revoke'), clientGroupId: z.number().int().positive(), email: z.string().email() }),
  z.object({ type: z.literal('show.create'), title: z.string().trim().min(1).max(180), venue: z.string().trim().min(1).max(180), startsAt: z.string().datetime(), endsAt: z.string().datetime().nullable().optional(), ticketUrl: z.string().url().nullable().optional(), guestListEnabled: z.boolean().default(false), guestListCapacity: z.number().int().positive().nullable().optional() }),
  z.object({ type: z.literal('show.update'), showId: z.number().int().positive(), title: z.string().trim().min(1).max(180), venue: z.string().trim().min(1).max(180), startsAt: z.string().datetime(), endsAt: z.string().datetime().nullable().optional(), ticketUrl: z.string().url().nullable().optional(), guestListEnabled: z.boolean().default(false), guestListCapacity: z.number().int().positive().nullable().optional() }),
  z.object({ type: z.literal('show.archive'), showId: z.number().int().positive() }),
  z.object({ type: z.literal('guest.checkin'), entryId: z.number().int().positive(), checkedIn: z.boolean() }),
  z.object({ type: z.literal('credential.status'), credentialId: z.number().int().positive(), evidenceStatus: z.enum(['pending', 'review', 'verified', 'blocked', 'rejected']).optional(), rightsStatus: z.enum(['pending', 'text_only', 'not_applicable', 'approved', 'restricted', 'rejected']).optional(), publicStatus: z.enum(['hidden', 'text_only', 'draft', 'published']).optional() }),
  z.object({ type: z.literal('package.create'), name: z.string().trim().min(1).max(160), audience: z.enum(['wedding', 'corporate', 'live']), description: z.string().trim().min(1).max(1200), baseAmountCents: z.number().int().nonnegative() }),
  z.object({ type: z.literal('package.update'), packageId: z.number().int().positive(), name: z.string().trim().min(1).max(160), audience: z.enum(['wedding', 'corporate', 'live']), description: z.string().trim().min(1).max(1200), baseAmountCents: z.number().int().nonnegative() }),
  z.object({ type: z.literal('package.archive'), packageId: z.number().int().positive() }),
  z.object({ type: z.literal('automation.run') }),
  z.object({ type: z.literal('automation.retry'), automationId: z.number().int().positive() }),
  z.object({ type: z.literal('integration.status'), key: z.string().trim().min(1).max(80), provider: z.string().trim().min(1).max(120), status: z.enum(['not_configured', 'configured', 'disabled', 'ready_for_secret', 'binding_required', 'not_selected']), lastError: z.string().trim().max(1000).nullable().optional() }),
  z.object({ type: z.literal('staff.upsert'), email: z.string().trim().email().max(200), displayName: z.string().trim().min(1).max(160), role: z.enum(['owner', 'manager', 'sales', 'operations', 'content', 'staff']), clerkUserId: z.string().regex(/^[A-Za-z0-9_-]{6,128}$/).optional() }),
  z.object({ type: z.literal('staff.status'), email: z.string().trim().email().max(200), active: z.boolean() }),
]).and(z.object({ submissionKey: z.string().trim().min(12).max(160).optional() }));

export type AdminCommand = z.infer<typeof commandSchema>;

export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return Response.json({error:'Cross-origin requests are not allowed.'},{status:403});
  }
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  const parsed = commandSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? 'Invalid command.' }, { status: 400 });
  }

  if (!canRunAdminCommand(auth.role, parsed.data.type)) {
    return Response.json({ error: 'This staff role cannot perform that command.' }, { status: 403 });
  }

  return runNeonAdminCommand(getNeonDb(), auth, parsed.data, new URL(request.url).origin);
}
