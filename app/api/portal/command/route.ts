import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { getDb, getD1Binding } from '@/db';
import { bookings } from '@/db/schema';
import { canRunPortalCommand, getPortalCapabilities } from '@/lib/authorization';
import { commandReplay, insertAudited, CommandReplayConflict } from '@/lib/command-replay';
import { getPortalMembership, getPortalSnapshot } from '@/lib/portal-data';
import { getNeonDb } from '@/db/neon';
import { runNeonPortalCommand } from '@/lib/neon-portal-command';

const schema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('music.add'), bookingId: z.number().int().positive(), song: z.string().trim().min(1).max(180), artist: z.string().trim().max(180).nullable().optional(), requestType: z.enum(['must_play', 'play_if_possible', 'do_not_play', 'special_moment']), moment: z.string().trim().max(160).nullable().optional(), notes: z.string().trim().max(1000).nullable().optional() }),
  z.object({ type: z.literal('questionnaire.save'), bookingId: z.number().int().positive(), response: z.record(z.string(), z.unknown()).refine((value) => JSON.stringify(value).length <= 32768, 'Questionnaire answers are too long.'), expectedVersion: z.number().int().nonnegative().optional(), submit: z.boolean().default(false) }),
  z.object({ type: z.literal('message.send'), bookingId: z.number().int().positive(), body: z.string().trim().min(1).max(4000) }),
  z.object({ type: z.literal('timeline.status'), bookingId: z.number().int().positive(), itemId: z.number().int().positive(), status: z.enum(['planned', 'confirmed', 'complete']) }),
]).and(z.object({ submissionKey: z.string().trim().min(12).max(160).optional() }));

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 65536) return Response.json({ error: 'The planning update is too large.' }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { body = null; }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? 'Invalid request.' }, { status: 400 });

  if (process.env.DATABASE_URL) return runNeonPortalCommand(getNeonDb(), user, parsed.data);

  try {
    const db = getDb();
    const command = parsed.data;
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, command.bookingId)).limit(1);
    if (!booking?.clientGroupId) return Response.json({ error: 'Booking not found.' }, { status: 404 });
    const membership = await getPortalMembership(user, booking.clientGroupId);
    if (!membership) return Response.json({ error: 'Booking not found.' }, { status: 404 });
    if (!canRunPortalCommand(membership.role, command.type)) return Response.json({ error: 'Your portal role cannot perform that action.' }, { status: 403 });

    const replay = await commandReplay(user.email, command);
    if (replay && !replay.matches) return Response.json({ error: 'Retry key does not match this update.' }, { status: 409 });
    if (!replay) {
      if (command.type === 'music.add') {
        await insertAudited({ table: 'music_requests', columns: ['booking_id', 'song', 'artist', 'request_type', 'moment', 'requested_by', 'notes'],
          values: [command.bookingId, command.song, command.artist ?? null, command.requestType, command.moment ?? null, user.email, command.notes ?? null],
          actor: user.email, entityType: 'booking', entityId: String(command.bookingId), command });
      } else if (command.type === 'message.send') {
        await insertAudited({ table: 'messages', columns: ['booking_id', 'sender_email', 'recipient_scope', 'body'],
          values: [command.bookingId, user.email, 'all', command.body], actor: user.email, entityType: 'booking', entityId: String(command.bookingId), command });
      } else {
        const binding = getD1Binding();
        const at = new Date().toISOString();
        const mutation = command.type === 'questionnaire.save'
          ? binding.prepare(`INSERT INTO questionnaire_responses (booking_id, version, response_json, status, submitted_at, updated_at)
              SELECT ?, ?, ?, ?, ?, ? WHERE COALESCE((SELECT MAX(version) FROM questionnaire_responses WHERE booking_id = ?), 0) = ? RETURNING id`)
            .bind(command.bookingId, (command.expectedVersion ?? 0) + 1, JSON.stringify(command.response), command.submit ? 'submitted' : 'draft', command.submit ? at : null, at, command.bookingId, command.expectedVersion ?? 0)
          : binding.prepare(`UPDATE timeline_items SET status = ?, updated_at = ? WHERE id = ? AND booking_id = ? RETURNING id`)
            .bind(command.status, at, command.itemId, command.bookingId);
        const saved = await binding.batch([mutation,
          binding.prepare(`INSERT INTO audit_events (actor_email, action, entity_type, entity_id, data_json)
            SELECT ?, ?, 'booking', ?, ? WHERE changes() = 1`).bind(user.email, command.type, String(command.bookingId), JSON.stringify(command)),
        ]);
        if (!saved[0].results.length) {
          if (command.type === 'questionnaire.save') {
            const concurrentReplay = await commandReplay(user.email, command);
            if (concurrentReplay) {
              if (!concurrentReplay.matches) throw new CommandReplayConflict('Retry key does not match this update.');
              return Response.json({ ok: true, duplicate: true, capabilities: getPortalCapabilities(membership.role), snapshot: await getPortalSnapshot(user, membership.clientGroupId) });
            }
            return Response.json({ error: 'This questionnaire changed in another session. Your answers are still here; copy any unsaved changes, then reload the latest version before saving.' }, { status: 409 });
          }
          return Response.json({ error: 'Timeline item not found.' }, { status: 404 });
        }
      }
    }
    const capabilities = getPortalCapabilities(membership.role);
    try { return Response.json({ ok: true, capabilities, snapshot: await getPortalSnapshot(user, membership.clientGroupId) }); }
    catch (error) {
      console.error('Saved portal update could not refresh its snapshot', error);
      return Response.json({ ok: true, capabilities, refreshRequired: true, message: 'Your update was saved. Refresh the portal to load the latest records.' });
    }
  } catch (error) {
    if (error instanceof CommandReplayConflict) return Response.json({ error: error.message }, { status: 409 });
    try {
      const replay = await commandReplay(user.email, parsed.data);
      if (replay) {
        if (!replay.matches) return Response.json({ error: 'Retry key does not match this update.' }, { status: 409 });
        const [booking] = await getDb().select().from(bookings).where(eq(bookings.id, parsed.data.bookingId)).limit(1);
        const snapshot = booking?.clientGroupId ? await getPortalSnapshot(user, booking.clientGroupId) : null;
        if (snapshot) return Response.json({ ok: true, duplicate: true, capabilities: getPortalCapabilities(snapshot.user.role), snapshot });
      }
    } catch { /* Retry state could not be verified. Never claim an unverified save. */ }
    console.error('Portal update failed', error);
    return Response.json({ error: 'The planning update could not be saved. Your entries are preserved; please try again.' }, { status: 500 });
  }
}
