import { z } from 'zod';
import { bookingDecisionInput, bookingKinds, type BookingCue } from './booking-decision.ts';

const endpoint = 'https://api.subq.ai/v1/systemone';
const model = 'subq-snap-1.3';
const answerKind = z.enum([...bookingKinds, 'unknown']);
const probability = z.number().min(0).max(1);
const expected = z.object({
  model: z.literal(model),
  answers: z.object({
    event: z.object({
      type: z.literal('choice'), choice: answerKind, confidence: probability,
      probabilities: z.record(answerKind, probability),
    }),
  }),
});
const criteria = {
  wedding: 'A wedding ceremony or reception',
  corporate: 'A company event, structured program or game show',
  gala: 'A fundraiser or formal nonprofit program',
  live: 'An artist performance or showcase, not nightclub DJ or sports',
  private: 'A private social celebration',
  sports: 'Sports team or arena entertainment',
  nightlife: 'Nightlife or promoter-led club DJ event',
  unknown: 'Insufficient information or conflicting categories',
} as const;
type Transport = typeof fetch;

async function boundedJson(body: ReadableStream<Uint8Array> | null, limit: number) {
  if (!body) return undefined;
  const reader = body.getReader();
  const output = new Uint8Array(limit);
  let offset = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(output.subarray(0, offset))) as unknown;
      if (offset + value.length > limit) { void reader.cancel().catch(() => {}); return undefined; }
      output.set(value, offset);
      offset += value.length;
    }
  } finally { reader.releaseLock(); }
}

export async function requestRoomBookingDecision(input: BookingCue, apiKey: string, transport: Transport = fetch) {
  const cue = bookingDecisionInput.safeParse(input);
  if (!cue.success || !apiKey || cue.data.audience === 'unsure' || cue.data.format === 'unsure') return { choice: null, probability: null };
  try {
    const response = await transport(endpoint, {
      method: 'POST', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(1900),
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model,
        state: { audience: cue.data.audience, format: cue.data.format },
        questions: { event: { type: 'choice', instructions: 'Choose the matching booking intake solely from these two choices. Use unknown if ambiguous. Do not infer traits, destination URLs or availability.', criteria } },
      }),
    });
    if (!response.ok) return { choice: null, probability: null };
    const result = expected.safeParse(await boundedJson(response.body, 16384));
    if (!result.success) return { choice: null, probability: null };
    const item = result.data.answers.event;
    const values = Object.values(item.probabilities);
    const selected = item.probabilities[item.choice];
    const sum = values.reduce((total, n) => total + n, 0);
    // A valid label with contradictory or malformed confidence is not permission.
    if (item.choice === 'unknown' || Math.abs(sum - 1) > 0.03 || selected < Math.max(...values) || item.confidence < 0.75) return { choice: null, probability: null };
    return { choice: item.choice, probability: selected };
  } catch { return { choice: null, probability: null }; }
}

export async function readRoomsBookingCue(body: ReadableStream<Uint8Array> | null) {
  try { return bookingDecisionInput.safeParse(await boundedJson(body, 256)); }
  catch { return bookingDecisionInput.safeParse(undefined); }
}
