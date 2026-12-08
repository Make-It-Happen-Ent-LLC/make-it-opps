import { validatedBlueprint } from '@/lib/flagship-planner';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getD1Binding, getDb } from '@/db';
import { leads } from '@/db/schema';
import { getNeonDb } from '@/db/neon';
import { auditEvents as neonAuditEvents } from '@/db/neon-schema';
import { persistNeonInquiry } from '@/lib/neon-inquiries';
import { enforceNeonPublicRateLimit } from '@/lib/neon-public-limit';
import { recordAudit } from '@/lib/audit';
import { isCalendarDate } from '@/lib/validation';
import { sendInquiryNotification } from '@/lib/email';
import { enforcePublicRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const inquirySchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().max(80).default(''),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(50).nullable().optional(),
  company: z.string().trim().max(160).nullable().optional(),
  eventType: z.enum(['Wedding', 'Corporate event', 'Live / nightlife', 'Sports / Arena', 'Artist / Live Performance', 'Nightlife / Club', 'Gala / nonprofit', 'Private event', 'Other', 'Press / Media']),
  eventDate: z.string().trim().refine((value) => value === '' || isCalendarDate(value), 'Choose a valid calendar date.').nullable().optional(),
  venue: z.string().trim().max(240).nullable().optional(),
  city: z.string().trim().max(160).nullable().optional(),
  guestCount: z.number().int().positive().max(100000).nullable().optional(),
  budgetRange: z.string().trim().max(120).nullable().optional(),
  dateFlexible: z.boolean().optional(),
  sonicBlueprint: z.unknown().optional(),
  details: z.string().trim().max(5000).nullable().optional(),
  sourcePage: z.string().trim().max(300).default('/'),
  source: z.string().trim().max(120).default('website'),
  submissionKey: z.string().trim().min(12).max(160),
  referrer: z.string().trim().max(1000).nullable().optional(),
  utmSource: z.string().trim().max(160).nullable().optional(),
  utmMedium: z.string().trim().max(160).nullable().optional(),
  utmCampaign: z.string().trim().max(160).nullable().optional(),
  utmContent: z.string().trim().max(160).nullable().optional(),
  consent: z.literal(true),
  website: z.string().max(0).optional().default(''),
  startedAt: z.number().nullable().optional(),
});

export async function POST(request: Request) {
  const parsed = inquirySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const labels: Record<string, string> = { firstName: 'Enter your first name.', email: 'Enter a valid email address.', eventDate: 'Choose a valid event date.', eventType: 'Choose an event type.', consent: 'Please confirm that DJ YS may contact you about this request.', guestCount: 'Enter a valid guest count.' };
    return Response.json({ error: labels[String(parsed.error.issues[0]?.path[0])] ?? 'Check the form fields and keep your message within the stated limits.' }, { status: 400 });
  }

  const payload = parsed.data;
  const blueprint = validatedBlueprint(payload.sonicBlueprint);
  if (payload.sonicBlueprint !== undefined && (!blueprint || blueprint.event !== payload.eventType)) {
    return Response.json({ error: 'The sonic blueprint no longer matches the event type. Update or remove it before sending.' }, { status: 400 });
  }
  const typedNote = payload.details ?? '';
  const extra = [payload.dateFlexible ? 'Date: flexible' : '', blueprint ? 'Sonic blueprint (planning draft): ' + JSON.stringify(blueprint) : ''].filter(Boolean).join('\n');
  const inquiryData = { ...payload, eventDate: payload.dateFlexible ? null : payload.eventDate, details: [typedNote,extra].filter(Boolean).join('\n\n')||null };

  // Native Vercel preview uses Neon; never fall back to D1 after a failed Neon write.
  // The legacy Worker path below is retained only while the old runtime is preserved.
  if (process.env.DATABASE_URL) {
    try {
      const db = getNeonDb();
      const limited = await enforceNeonPublicRateLimit(db, request, 'inquiry', { limit: 8, windowMs: 10 * 60 * 1000 });
      if (limited) return limited;
      if (parsed.data.startedAt && Date.now() - parsed.data.startedAt < 1500) {
        return Response.json({ error: 'Please review your details and try again.' }, { status: 400 });
      }
      const data = inquiryData;
      const { leadId, duplicate } = await persistNeonInquiry(db, data);
      if (duplicate) return Response.json({ ok: true, leadId, duplicate: true }, { status: 200 });
      const normalizedEmail = data.email.toLowerCase();
      const notification = await sendInquiryNotification({
        leadId, name: [data.firstName, data.lastName].filter(Boolean).join(' '),
        email: normalizedEmail, eventType: data.eventType, eventDate: data.eventDate || null,
        venue: data.venue ?? null, message: data.details ?? null, phone: data.phone ?? null,
        company: data.company ?? null, city: data.city ?? null, guestCount: data.guestCount ?? null,
        budgetRange: data.budgetRange ?? null, sourcePage: data.sourcePage,
      });
      try {
        await db.insert(neonAuditEvents).values({
          actorEmail: normalizedEmail, action: 'inquiry.notification',
          entityType: 'lead', entityId: String(leadId),
          dataJson: JSON.stringify({ emailStatus: notification.status }),
        });
      } catch (auditError) { console.error('Inquiry notification audit failed', auditError); }
      return Response.json({ ok: true, leadId, emailStatus: notification.status,
        message: 'Your request was received. Date and pricing are confirmed only after DJ YS reviews the details.' }, { status: 201 });
    } catch (error) {
      console.error('Neon inquiry persistence failed', error);
      return Response.json({ error: 'The request could not be saved right now. Please try again in a moment.' }, { status: 503 });
    }
  }

  try {
    const limited = await enforcePublicRateLimit(request, 'inquiry', { limit: 8, windowMs: 10 * 60 * 1000 });
    if (limited) return limited;
    if (parsed.data.startedAt && Date.now() - parsed.data.startedAt < 1500) return Response.json({ error: 'Please review your details and try again.' }, { status: 400 });
    const db = getDb();
    const data = inquiryData;
    const normalizedEmail = data.email.toLowerCase();
    const [duplicate] = await db.select({ id: leads.id }).from(leads).where(eq(leads.submissionKey, data.submissionKey)).limit(1);
    if (duplicate) return Response.json({ ok: true, leadId: duplicate.id, duplicate: true }, { status: 200 });

    const displayName = data.company || [data.firstName, data.lastName].filter(Boolean).join(' ');
    const priority = ['Corporate event', 'Gala / nonprofit'].includes(data.eventType) ? 'high' : 'normal';
    const nextActionAt = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();
    const auditData = JSON.stringify({ source: data.source, sourcePage: data.sourcePage, notification: 'pending' });
    const binding = getD1Binding();

    // D1 batches are transactional. Supplying every dependent write in one batch
    // prevents partial contacts, client groups, leads, tasks, or attribution rows.
    const batch = await binding.batch([
      binding.prepare(`
        INSERT INTO contacts (
          first_name, last_name, email, phone, contact_type, company, city, created_at, updated_at
        ) VALUES (?, ?, ?, ?, 'prospect', ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT(email) DO UPDATE SET
          first_name = excluded.first_name,
          last_name = excluded.last_name,
          phone = COALESCE(excluded.phone, contacts.phone),
          company = COALESCE(excluded.company, contacts.company),
          city = COALESCE(excluded.city, contacts.city),
          updated_at = CURRENT_TIMESTAMP
      `).bind(data.firstName, data.lastName, normalizedEmail, data.phone ?? null, data.company ?? null, data.city ?? null),
      binding.prepare(`
        INSERT INTO client_groups (
          name, primary_contact_id, event_type, status, created_at, updated_at
        )
        SELECT ?, id, ?, 'prospect', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        FROM contacts
        WHERE email = ?
      `).bind(displayName, data.eventType, normalizedEmail),
      binding.prepare(`
        INSERT INTO leads (
          contact_id, client_group_id, event_type, event_date, venue, city,
          guest_count, budget_range, message, source, source_page, submission_key,
          stage, priority, next_action_at, created_at, updated_at
        )
        SELECT c.id, g.id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        FROM contacts c
        JOIN client_groups g ON g.primary_contact_id = c.id
        WHERE c.email = ?
        ORDER BY g.id DESC
        LIMIT 1
      `).bind(
        data.eventType,
        data.eventDate || null,
        data.venue ?? null,
        data.city ?? null,
        data.guestCount ?? null,
        data.budgetRange ?? null,
        data.details ?? null,
        data.source,
        data.sourcePage,
        data.submissionKey,
        priority,
        nextActionAt,
        normalizedEmail,
      ),
      binding.prepare(`
        INSERT INTO attribution_touches (
          lead_id, source, medium, campaign, content, landing_page, referrer, created_at
        )
        SELECT id, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP
        FROM leads
        WHERE submission_key = ?
      `).bind(data.utmSource ?? data.source, data.utmMedium ?? null, data.utmCampaign ?? null, data.utmContent ?? null, data.sourcePage, data.referrer ?? null, data.submissionKey),
      binding.prepare(`
        INSERT INTO tasks (
          title, description, status, priority, due_at, lead_id, created_at, updated_at
        )
        SELECT ?, ?, 'open', priority, next_action_at, id, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        FROM leads
        WHERE submission_key = ?
      `).bind(
        `Review new ${data.eventType.toLowerCase()} inquiry — ${displayName}`,
        data.eventDate ? `Requested date: ${data.eventDate}` : 'No date supplied.',
        data.submissionKey,
      ),
      binding.prepare(`
        INSERT INTO audit_events (
          actor_email, action, entity_type, entity_id, data_json, created_at
        )
        SELECT ?, 'inquiry.submitted', 'lead', CAST(id AS TEXT), ?, CURRENT_TIMESTAMP
        FROM leads
        WHERE submission_key = ?
      `).bind(normalizedEmail, auditData, data.submissionKey),
      binding.prepare('SELECT id FROM leads WHERE submission_key = ? LIMIT 1').bind(data.submissionKey),
    ]);

    const leadResult = batch.at(-1)?.results?.[0] as { id?: number } | undefined;
    if (!leadResult?.id) throw new Error('Inquiry transaction completed without a lead identifier.');
    const leadId = leadResult.id;

    const name = [data.firstName, data.lastName].filter(Boolean).join(' ');
    const email = await sendInquiryNotification({ leadId, name, email: normalizedEmail, eventType: data.eventType, eventDate: data.eventDate || null, venue: data.venue ?? null, message: data.details ?? null, phone:data.phone ?? null, company:data.company ?? null, city:data.city ?? null, guestCount:data.guestCount ?? null, budgetRange:data.budgetRange ?? null, sourcePage:data.sourcePage });
    try {
      await recordAudit({ actorEmail: normalizedEmail, action: 'inquiry.notification', entityType: 'lead', entityId: leadId, data: { emailStatus: email.status } });
    } catch (auditError) {
      console.error('Inquiry notification audit failed', auditError);
    }

    return Response.json({ ok: true, leadId, emailStatus: email.status, message: 'Your request was received. Date and pricing are confirmed only after DJ YS reviews the details.' }, { status: 201 });
  } catch (error) {
    try {
      const [duplicate] = await getDb().select({ id: leads.id }).from(leads).where(eq(leads.submissionKey, parsed.data.submissionKey)).limit(1);
      if (duplicate) return Response.json({ ok: true, leadId: duplicate.id, duplicate: true }, { status: 200 });
    } catch { /* Keep the original failure when the data store is unavailable. */ }
    console.error('Inquiry persistence failed', error);
    return Response.json({ error: 'The request could not be saved right now. Please try again in a moment.' }, { status: 500 });
  }
}
