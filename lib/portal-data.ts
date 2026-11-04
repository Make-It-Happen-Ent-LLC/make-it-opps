import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { getD1Binding, getDb } from '@/db';
import {
  bookings,
  clientGroups,
  documents,
  messages,
  musicRequests,
  paymentSchedules,
  portalMemberships,
  questionnaireResponses,
  timelineItems,
  vendors,
} from '@/db/schema';
import { canReadPortalFinancials, canReadPortalDocument, normalizePortalRole } from '@/lib/authorization';
import type { ChatGPTUser } from '@/app/chatgpt-auth';

export type PortalSnapshot = {
  user: { email: string; displayName: string; role: string };
  clientGroups: Array<{ id: number; name: string; role: string }>;
  clientGroup: { id: number; name: string; eventType: string; status: string };
  bookings: Array<{
    id: number;
    eventDate: string;
    venue: string | null;
    status: string;
    contractStatus: string;
    paymentStatus?: string;
    totalAmountCents?: number;
    balanceDueCents?: number;
    questionnaire: { id: number | null; version: number; status: string; responseJson: string };
    timeline: Array<{ id: number; title: string; category: string; startAt: string; durationMinutes: number; owner: string | null; notes: string | null; status: string }>;
    music: Array<{ id: number; song: string; artist: string | null; requestType: string; moment: string | null; requestedBy: string | null; notes: string | null; status: string }>;
    vendors: Array<{ id: number; vendorType: string; company: string; contactName: string | null; email: string | null; phone: string | null; notes: string | null }>;
    payments?: Array<{ id: number; label: string; amountCents: number; dueAt: string; status: string; paidAt: string | null }>;
    messages: Array<{ id: number; senderEmail: string; body: string; createdAt: string }>;
    documents: Array<{ id: number; documentType: string; name: string; visibility: string; createdAt: string }>;
  }>;
};


export async function getPortalMembership(user: ChatGPTUser, clientGroupId?: number) {
  if (process.env.DATABASE_URL) {
    const { getNeonPortalMembership } = await import('./neon-portal-data');
    const { getNeonDb } = await import('@/db/neon');
    return getNeonPortalMembership(getNeonDb(), user, clientGroupId);
  }
  const db = getDb();
  const [membership] = await db.select().from(portalMemberships).where(and(eq(portalMemberships.email, user.email.toLowerCase()), inArray(portalMemberships.status, ['invited', 'active', 'accepted']), ...(clientGroupId === undefined ? [] : [eq(portalMemberships.clientGroupId, clientGroupId)]))).limit(1);
  if (!membership || !normalizePortalRole(membership.role)) return null;
  if (membership.status === 'invited') {
    const acceptedAt = new Date().toISOString();
    const binding = getD1Binding();
    await binding.batch([
      binding.prepare(`UPDATE portal_memberships SET status = 'accepted', accepted_at = ?, updated_at = ?
        WHERE id = ? AND status = 'invited'`).bind(acceptedAt, acceptedAt, membership.id),
      binding.prepare(`INSERT INTO audit_events (actor_email, action, entity_type, entity_id, data_json, created_at)
        SELECT ?, 'portal.invite_accepted', 'portal_membership', ?, ?, ? WHERE changes() = 1`)
        .bind(user.email.toLowerCase(), String(membership.id), JSON.stringify({ clientGroupId: membership.clientGroupId }), acceptedAt),
    ]);
    const [current] = await db.select().from(portalMemberships).where(eq(portalMemberships.id, membership.id)).limit(1);
    return current && ['accepted', 'active'].includes(current.status) ? current : null;
  }
  return membership;
}

export async function getPortalSnapshot(user: ChatGPTUser, clientGroupId?: number): Promise<PortalSnapshot | null> {
  if (process.env.DATABASE_URL) {
    const { getNeonPortalSnapshot } = await import('./neon-portal-data');
    const { getNeonDb } = await import('@/db/neon');
    return getNeonPortalSnapshot(getNeonDb(), user, clientGroupId);
  }
  const db = getDb();
  const membership = await getPortalMembership(user, clientGroupId);
  if (!membership || !normalizePortalRole(membership.role)) return null;
  const [group] = await db.select().from(clientGroups).where(eq(clientGroups.id, membership.clientGroupId)).limit(1);
  if (!group) return null;
  const bookingRows = await db.select().from(bookings).where(eq(bookings.clientGroupId, group.id)).orderBy(asc(bookings.eventDate));

  const bookingData = await Promise.all(bookingRows.map(async (booking) => {
    const [questionnaireRows, timelineRows, musicRows, vendorRows, paymentRows, messageRows, documentRows] = await Promise.all([
      db.select().from(questionnaireResponses).where(eq(questionnaireResponses.bookingId, booking.id)).orderBy(desc(questionnaireResponses.version), desc(questionnaireResponses.id)).limit(1),
      db.select().from(timelineItems).where(eq(timelineItems.bookingId, booking.id)).orderBy(asc(timelineItems.startAt)),
      db.select().from(musicRequests).where(eq(musicRequests.bookingId, booking.id)).orderBy(asc(musicRequests.createdAt)),
      db.select().from(vendors).where(eq(vendors.bookingId, booking.id)),
      db.select().from(paymentSchedules).where(eq(paymentSchedules.bookingId, booking.id)).orderBy(asc(paymentSchedules.dueAt)),
      db.select().from(messages).where(eq(messages.bookingId, booking.id)).orderBy(asc(messages.createdAt)),
      db.select().from(documents).where(eq(documents.bookingId, booking.id)).orderBy(asc(documents.createdAt)),
    ]);
    const visibleDocuments = documentRows.filter((document) => canReadPortalDocument(membership.role, document));
    return {
      id: booking.id,
      eventDate: booking.eventDate,
      venue: booking.venue,
      status: booking.status,
      contractStatus: booking.contractStatus,
      ...(canReadPortalFinancials(membership.role) ? {
        paymentStatus: booking.paymentStatus,
        totalAmountCents: booking.totalAmountCents,
        balanceDueCents: booking.balanceDueCents,
        payments: paymentRows.map((payment) => ({ id: payment.id, label: payment.label, amountCents: payment.amountCents, dueAt: payment.dueAt, status: payment.status, paidAt: payment.paidAt })),
      } : {}),
      questionnaire: { id: questionnaireRows[0]?.id ?? null, version: questionnaireRows[0]?.version ?? 0, status: questionnaireRows[0]?.status ?? 'not_started', responseJson: questionnaireRows[0]?.responseJson ?? '{}' },
      timeline: timelineRows,
      music: musicRows,
      vendors: vendorRows,
      messages: messageRows.filter((message) => message.recipientScope === 'all' || message.recipientScope === membership.role || message.senderEmail.toLowerCase() === user.email.toLowerCase()).map((message) => ({ id: message.id, senderEmail: message.senderEmail, body: message.body, createdAt: message.createdAt })),
      documents: visibleDocuments.map((document) => ({ id: document.id, documentType: document.documentType, name: document.name, visibility: document.visibility, createdAt: document.createdAt })),
    };
  }));

  const groups = await db.select({ id: clientGroups.id, name: clientGroups.name, role: portalMemberships.role })
    .from(portalMemberships).innerJoin(clientGroups, eq(clientGroups.id, portalMemberships.clientGroupId))
    .where(and(eq(portalMemberships.email, user.email.toLowerCase()), inArray(portalMemberships.status, ['invited', 'active', 'accepted'])));
  return {
    clientGroups: groups.filter((group) => normalizePortalRole(group.role)),
    user: { email: user.email, displayName: user.displayName, role: membership.role },
    clientGroup: { id: group.id, name: group.name, eventType: group.eventType, status: group.status },
    bookings: bookingData,
  };
}
