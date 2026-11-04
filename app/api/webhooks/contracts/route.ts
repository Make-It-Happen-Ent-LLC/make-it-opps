import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb, getD1Binding } from '@/db';
import { contracts } from '@/db/schema';
import { getNeonDb } from '@/db/neon';
import { applyNeonContractEvent } from '@/lib/neon-contracts';

const schema = z.object({ externalId: z.string().min(1).max(240), status: z.enum(['sent', 'viewed', 'signed', 'declined', 'expired']), signedDocumentKey: z.string().max(500).nullable().optional() });

export async function POST(request: Request) {
  const secret = process.env.CONTRACT_WEBHOOK_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return Response.json({ error: 'Unauthorized.' }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? 'Invalid contract event.' }, { status: 400 });
  if (process.env.DATABASE_URL) return applyNeonContractEvent(getNeonDb(), parsed.data);
  try {
    const db = getDb();
    const [contract] = await db.select().from(contracts).where(eq(contracts.externalId, parsed.data.externalId)).limit(1);
    if (!contract) return Response.json({ error: 'Contract not found.' }, { status: 404 });
    const updatedAt = new Date().toISOString();
    const binding = getD1Binding();
    const statements = [binding.prepare(`UPDATE contracts SET status = ?,
      signed_at = CASE WHEN ? = 'signed' THEN COALESCE(signed_at, ?) ELSE signed_at END,
      document_key = CASE WHEN ? = 'signed' THEN COALESCE(?, document_key) ELSE document_key END, updated_at = ?
      WHERE id = ? AND status NOT IN ('signed', 'declined', 'expired') AND status != ?
        AND NOT (status = 'viewed' AND ? = 'sent') RETURNING id`)
      .bind(parsed.data.status, parsed.data.status, updatedAt, parsed.data.status, parsed.data.signedDocumentKey ?? null, updatedAt, contract.id, parsed.data.status, parsed.data.status)];
    if (contract.bookingId) statements.push(binding.prepare(`UPDATE bookings SET contract_status = ?, updated_at = ? WHERE id = ? AND changes() = 1`)
      .bind(parsed.data.status, updatedAt, contract.bookingId));
    statements.push(binding.prepare(`INSERT INTO audit_events (actor_email, action, entity_type, entity_id, data_json)
      SELECT 'contract-webhook', ?, 'contract', ?, ? WHERE changes() = 1`)
      .bind(`contract.${parsed.data.status}`, String(contract.id), JSON.stringify({ externalId: parsed.data.externalId })));
    await binding.batch(statements);
    return Response.json({ received: true });
  } catch (error) {
    console.error('Contract webhook failed', error);
    return Response.json({ error: 'Contract event processing failed.' }, { status: 500 });
  }
}
