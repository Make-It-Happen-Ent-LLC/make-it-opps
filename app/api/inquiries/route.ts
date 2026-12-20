import { z } from 'zod';
import { getNeonDb } from '@/db/neon';
import { auditEvents as neonAuditEvents } from '@/db/neon-schema';
import { persistNeonInquiry } from '@/lib/neon-inquiries';
import { enforceNeonPublicRateLimit } from '@/lib/neon-public-limit';
import { isCalendarDate } from '@/lib/validation';
import { sendInquiryNotification } from '@/lib/email';

export const dynamic = 'force-dynamic';

const inquirySchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().max(80).default(''),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(50).nullable().optional(),
  company: z.string().trim().max(160).nullable().optional(),
  eventType: z.enum(['Wedding', 'Corporate event', 'Live / nightlife', 'Sports / Arena', 'Artist / Live Performance', 'Nightlife / Club', 'Gala / nonprofit', 'Private event', 'Other']),
  eventDate: z.string().trim().refine((value) => value === '' || isCalendarDate(value), 'Choose a valid calendar date.').nullable().optional(),
  venue: z.string().trim().max(240).nullable().optional(),
  city: z.string().trim().max(160).nullable().optional(),
  guestCount: z.number().int().positive().max(100000).nullable().optional(),
  budgetRange: z.string().trim().max(120).nullable().optional(),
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

    try {
      const db = getNeonDb();
      const limited = await enforceNeonPublicRateLimit(db, request, 'inquiry', { limit: 8, windowMs: 10 * 60 * 1000 });
      if (limited) return limited;
      if (parsed.data.startedAt && Date.now() - parsed.data.startedAt < 1500) {
        return Response.json({ error: 'Please review your details and try again.' }, { status: 400 });
      }
      const data = parsed.data;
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
        await db.transaction(async (tx) => { await tx.insert(neonAuditEvents).values({
          actorEmail: normalizedEmail, action: 'inquiry.notification',
          entityType: 'lead', entityId: String(leadId),
          dataJson: JSON.stringify({ emailStatus: notification.status }),
        }); });
      } catch (auditError) { console.error('Inquiry notification audit failed', auditError); }
      return Response.json({ ok: true, leadId, emailStatus: notification.status,
        message: 'Your request was received. Date and pricing are confirmed only after DJ YS reviews the details.' }, { status: 201 });
    } catch (error) {
      console.error('Neon inquiry persistence failed', error);
      return Response.json({ error: 'The request could not be saved right now. Please try again in a moment.' }, { status: 503 });
    }
}
