import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { auditEvents, proposals } from '@/db/schema';
import { proposalResponseMessage, requestContractHandoff, type ContractHandoffStatus } from '@/lib/proposal-response';
import { transitionProposal } from '@/lib/proposal-transition';
import { getNeonDb } from '@/db/neon';
import { respondToNeonProposal } from '@/lib/neon-proposals';

const schema = z.object({ token: z.string().trim().min(16).max(160), action: z.enum(['accept', 'decline']) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Invalid proposal response.' }, { status: 400 });
  if (process.env.DATABASE_URL) return respondToNeonProposal(getNeonDb(), parsed.data);
  try {
    const db = getDb();
    const [proposal] = await db.select().from(proposals).where(eq(proposals.publicToken, parsed.data.token)).limit(1);
    if (!proposal) return Response.json({ error: 'Proposal not found.' }, { status: 404 });
    if (['accepted', 'declined'].includes(proposal.status)) return Response.json({ status: proposal.status, message: 'This proposal already has a recorded response.' });
    if (proposal.status === 'draft' || proposal.status === 'expired') {
      return Response.json({ error: proposal.status === 'draft' ? 'This proposal has not been sent for a response.' : 'This proposal has expired. Contact the DJ YS team for an updated version.' }, { status: 409 });
    }
    if (proposal.expiresAt && new Date(proposal.expiresAt) <= new Date()) {
      await transitionProposal({ ...proposal, from: ['sent', 'viewed'], to: 'expired' });
      return Response.json({ error: 'This proposal has expired. Contact the DJ YS team for an updated version.' }, { status: 409 });
    }
    const status = parsed.data.action === 'accept' ? 'accepted' : 'declined';
    const changed = await transitionProposal({ ...proposal, from: ['sent', 'viewed'], to: status });
    if (!changed) {
      const [current] = await db.select().from(proposals).where(eq(proposals.id, proposal.id)).limit(1);
      if (current && ['accepted', 'declined'].includes(current.status)) return Response.json({ status: current.status, message: 'This proposal already has a recorded response.' });
      return Response.json({ error: 'This proposal is no longer available for a response.' }, { status: 409 });
    }

    let contractHandoff: ContractHandoffStatus | 'not_applicable' = 'not_applicable';
    if (status === 'accepted') {
      const result = await requestContractHandoff({
        url: process.env.CONTRACT_WEBHOOK_URL,
        secret: process.env.CONTRACT_WEBHOOK_SECRET,
        proposalId: proposal.id,
        leadId: proposal.leadId,
        totalAmountCents: proposal.totalAmountCents,
      });
      contractHandoff = result.status;

      if (result.status === 'failed') {
        console.error('Contract handoff webhook failed', { proposalId: proposal.id, httpStatus: result.httpStatus ?? null });
        try {
          await db.insert(auditEvents).values({
            actorEmail: 'system',
            action: 'proposal.contract_handoff_failed',
            entityType: 'proposal',
            entityId: String(proposal.id),
            dataJson: JSON.stringify({ leadId: proposal.leadId, httpStatus: result.httpStatus ?? null }),
          });
        } catch (auditError) {
          console.error('Contract handoff failure audit could not be recorded', { proposalId: proposal.id, auditError });
        }
      }
    }
    return Response.json({
      status,
      ...(status === 'accepted' ? { contractHandoff } : {}),
      message: proposalResponseMessage(status, contractHandoff),
    });
  } catch (error) {
    console.error('Proposal response failed', error);
    return Response.json({ error: 'Your response could not be recorded right now. Please try again.' }, { status: 500 });
  }
}
