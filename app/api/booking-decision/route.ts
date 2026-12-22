import { resolveNeonRuntimeEnv } from "@/lib/neon-runtime-env";
import { createGateway, experimental_decide as decide } from 'ai';
import { getVercelOidcToken } from '@vercel/oidc';
import { getNeonDb } from '@/db/neon';
import { bookingDecisionInput, suggestBooking } from '@/lib/booking-decision';
import { enforceNeonPublicRateLimit } from '@/lib/neon-public-limit';

export const dynamic = 'force-dynamic';
const headers = { 'cache-control': 'private, no-store' };

export async function POST(request: Request) {
  const reader = request.body?.getReader();
  const bytes = new Uint8Array(256);
  let len = 0;
  try {
    while (reader) {
      const part = await reader.read();
      if (part.done) break;
      if (len + part.value.length > bytes.length) {
        await reader.cancel();
        return Response.json({ error: 'Booking hints are too large.' }, { status: 413, headers });
      }
      bytes.set(part.value, len);
      len += part.value.length;
    }
  } catch {
    return Response.json({ error: 'Invalid booking hints.' }, { status: 400, headers });
  }
  let data: unknown;
  try { data = JSON.parse(new TextDecoder().decode(bytes.subarray(0, len))); } catch { data = null; }
  const parsed = bookingDecisionInput.safeParse(data);
  if (!parsed.success) return Response.json({error:'Invalid booking hints.'}, {status:400, headers});
  const enabled = process.env.DJYS_BOOKING_DECISIONS === 'true'
    && !!resolveNeonRuntimeEnv().databaseUrl && (process.env.RATE_LIMIT_SALT?.length ?? 0) >= 32;
  const result = await suggestBooking(parsed.data, enabled ? async cue => {
    const token = await getVercelOidcToken();
    if (!token) return { choice: null, probability: null };
    if (await enforceNeonPublicRateLimit(getNeonDb(), request, 'djys-booking-decisions', {limit: 6, windowMs: 3600000})) {
      return { choice: null, probability: null };
    }
    const { answers } = await decide({
      // Explicitly bind the ephemeral project OIDC credential, not a static Gateway API key.
      model: createGateway({apiKey:token}).decisionModel('typesafe-ai/jev'),
      state: cue,
      questions: { event: { type: 'choice', instructions: 'Suggest which intake fits these two explicit choices only. Choose unknown when ambiguous. Never infer personal traits or promise availability.', criteria: {
        wedding:'Wedding and ceremony', corporate:'Company programs, game shows, and brand events', gala:'Nonprofit or formal fundraising', live:'Artist bookings and showcases distinct from nightclub or sports programs', nightlife:'Nightclub bookings and promoter-led DJ sets', sports:'Sports team and arena in-game entertainment', private:'Private celebrations', unknown:'Insufficient information',
      }}},
      abortSignal: AbortSignal.timeout(2500), maxRetries: 0,
    });
    const answer = answers.event;
    return { choice: answer.choice, probability: answer.probabilities?.[answer.choice] };
  } : undefined);
  return Response.json(result, { headers });
}
