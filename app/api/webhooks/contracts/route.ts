import { z } from 'zod';
import { matchesSecret } from '@/lib/secret-compare';
import { getNeonDb } from '@/db/neon';
import { applyNeonContractEvent } from '@/lib/neon-contracts';

const schema = z.object({ externalId: z.string().min(1).max(240), status: z.enum(['sent', 'viewed', 'signed', 'declined', 'expired']), signedDocumentKey: z.string().max(500).nullable().optional() });

export async function POST(request: Request) {
  const secret = process.env.CONTRACT_WEBHOOK_SECRET;
  if (!secret || !matchesSecret(request.headers.get('authorization'), `Bearer ${secret}`)) return Response.json({ error: 'Unauthorized.' }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? 'Invalid contract event.' }, { status: 400 });
  return applyNeonContractEvent(getNeonDb(), parsed.data);
}
