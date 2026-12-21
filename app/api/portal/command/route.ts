import { z } from 'zod';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { getNeonDb } from '@/db/neon';
import { runNeonPortalCommand } from '@/lib/neon-portal-command';

const schema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('music.add'), bookingId: z.number().int().positive(), song: z.string().trim().min(1).max(180), artist: z.string().trim().max(180).nullable().optional(), requestType: z.enum(['must_play', 'play_if_possible', 'do_not_play', 'special_moment']), moment: z.string().trim().max(160).nullable().optional(), notes: z.string().trim().max(1000).nullable().optional() }),
  z.object({ type: z.literal('questionnaire.save'), bookingId: z.number().int().positive(), response: z.record(z.string(), z.unknown()).refine((value) => JSON.stringify(value).length <= 32768, 'Questionnaire answers are too long.'), expectedVersion: z.number().int().nonnegative().optional(), submit: z.boolean().default(false) }),
  z.object({ type: z.literal('message.send'), bookingId: z.number().int().positive(), body: z.string().trim().min(1).max(4000) }),
  z.object({ type: z.literal('timeline.status'), bookingId: z.number().int().positive(), itemId: z.number().int().positive(), status: z.enum(['planned', 'confirmed', 'complete']) }),
]).and(z.object({ submissionKey: z.string().trim().min(12).max(160).optional() }));

export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return Response.json({error:'Cross-origin requests are not allowed.'},{status:403});
  }
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 65536) return Response.json({ error: 'The planning update is too large.' }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { body = null; }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? 'Invalid request.' }, { status: 400 });

  return runNeonPortalCommand(getNeonDb(), user, parsed.data);
}
