import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getD1Binding, getDb } from '@/db';
import { shows } from '@/db/schema';
import { recordAudit } from '@/lib/audit';
import { guestListRegistrationParams, guestListRegistrationSql } from '@/lib/guest-list-registration';
import { enforcePublicRateLimit } from '@/lib/rate-limit';
import { enforceNeonPublicRateLimit } from '@/lib/neon-public-limit';
import { getNeonDb } from '@/db/neon';
import { registerNeonGuest, NeonGuestListError } from '@/lib/neon-guest-list';

const schema = z.object({
  showId: z.number().int().positive(),
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(50).nullable().optional(),
  partySize: z.number().int().min(1).max(12).default(1),
  consent: z.literal(true),
  website: z.string().max(0).optional().default(''),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const errors: Record<string, string> = { name: 'Enter your name.', email: 'Enter a valid email address.', partySize: 'Choose a party size from 1 to 12.', consent: 'Please confirm your guest-list consent.' };
    return Response.json({ error: errors[String(parsed.error.issues[0]?.path[0])] ?? 'Check the guest-list details and try again.' }, { status: 400 });
  }
  try {
    if (process.env.DATABASE_URL) {
      const db = getNeonDb();
      const limited = await enforceNeonPublicRateLimit(db, request, 'guest-list', { limit: 20, windowMs: 10 * 60 * 1000 });
      if (limited) return limited;
      const registered = await registerNeonGuest(db, parsed.data);
      return Response.json({ ok: true, entryId: registered.entryId, message: 'Guest-list request confirmed.' }, { status: 201 });
    }
    const limited = await enforcePublicRateLimit(request, 'guest-list', { limit: 20, windowMs: 10 * 60 * 1000 });
    if (limited) return limited;
    const db = getDb();
    const data = parsed.data;
    const [show] = await db.select().from(shows).where(and(eq(shows.id, data.showId), eq(shows.guestListEnabled, 1))).limit(1);
    if (!show || show.status !== 'scheduled') return Response.json({ error: 'Guest list is not available for this event.' }, { status: 404 });
    if (new Date(show.startsAt) <= new Date()) return Response.json({ error: 'This guest list has closed.' }, { status: 409 });

    const normalizedEmail = data.email.toLowerCase();
    const capacity = show.guestListCapacity ?? null;
    const result = await getD1Binding().prepare(guestListRegistrationSql).bind(...guestListRegistrationParams({
      showId: show.id,
      name: data.name,
      email: normalizedEmail,
      phone: data.phone ?? null,
      partySize: data.partySize,
      capacity,
      now: new Date().toISOString(),
    })).run<{ id: number }>();
    const entry = result.results[0];
    if (!entry) return Response.json({ error: 'Guest-list capacity has been reached.' }, { status: 409 });
    try {
      await recordAudit({ actorEmail: normalizedEmail, action: 'guest_list.submitted', entityType: 'guest_list_entry', entityId: entry.id, data: { showId: show.id, partySize: data.partySize } });
    } catch (auditError) {
      console.error('Guest-list audit failed', auditError);
    }
    return Response.json({ ok: true, entryId: entry.id, message: 'Guest-list request confirmed.' }, { status: 201 });
  } catch (error) {
    if (error instanceof NeonGuestListError) return Response.json({ error: error.message }, { status: error.status });
    console.error('Guest-list request failed', error);
    return Response.json({ error: 'The guest-list request could not be saved right now.' }, { status: 500 });
  }
}
