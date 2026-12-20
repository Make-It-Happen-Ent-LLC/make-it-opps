import { z } from 'zod';
import { getNeonDb } from '@/db/neon';
import { respondToNeonProposal } from '@/lib/neon-proposals';

const schema = z.object({ token: z.string().trim().min(16).max(160), action: z.enum(['accept', 'decline']) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Invalid proposal response.' }, { status: 400 });
  return respondToNeonProposal(getNeonDb(), parsed.data);
}
