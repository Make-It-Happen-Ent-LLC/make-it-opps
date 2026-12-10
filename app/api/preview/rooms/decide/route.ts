import { getNeonDb } from '@/db/neon';
import { suggestBooking } from '@/lib/booking-decision';
import { enforceNeonPublicRateLimit } from '@/lib/neon-public-limit';
import { noRoomSuggestion, roomsPreviewEnabled, roomSuggestion } from '@/lib/rooms-booking';
import { readRoomsBookingCue, requestRoomBookingDecision } from '@/lib/rooms-subq-decisions';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const headers = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };

export async function POST(request: Request) {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) return new Response(null, { status: 404, headers });
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response(null, { status: 403, headers });
  if (request.headers.get('content-type')?.split(';', 1)[0]?.trim() !== 'application/json') return new Response(null, { status: 415, headers });
  const cue = await readRoomsBookingCue(request.body);
  if (!cue.success) return Response.json({ error: 'Invalid booking choices.' }, { status: 400, headers });

  const apiKey = process.env.DJYS_SUBQ_API_KEY?.trim();
  const canUseSubQ = process.env.VERCEL_ENV === 'preview'
    && process.env.DJYS_BOOKING_DECISIONS === 'true'
    && apiKey && !!process.env.DATABASE_URL && (process.env.RATE_LIMIT_SALT?.length ?? 0) >= 32;
  const suggestion = await suggestBooking(cue.data, canUseSubQ ? async (safeCue) => {
    const blocked = await enforceNeonPublicRateLimit(getNeonDb(), request, 'djys-rooms-subq', { limit: 4, windowMs: 3600000 });
    if (blocked) return { choice: null, probability: null };
    return requestRoomBookingDecision(safeCue, apiKey);
  } : undefined);
  const checked = roomSuggestion.safeParse(suggestion);
  return Response.json(checked.success ? checked.data : noRoomSuggestion, { headers });
}
