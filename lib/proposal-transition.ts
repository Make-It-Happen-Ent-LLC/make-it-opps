import { getD1Binding } from '@/db';
import { leadStageForProposalStatus, type ProposalStatus } from '@/lib/workflow-integrity';

/** A guarded update and its dependent lead/audit writes run in one D1 transaction. */
export async function transitionProposal(input: {
  actor?: string; auditData?: unknown; id: number; leadId: number | null; from: ProposalStatus[]; to: ProposalStatus;
}): Promise<boolean> {
  const binding = getD1Binding();
  const at = new Date().toISOString();
  const statements = [binding.prepare(`UPDATE proposals SET status = ?, updated_at = ?,
      sent_at = CASE WHEN ? = 'sent' THEN COALESCE(sent_at, ?) ELSE sent_at END,
      accepted_at = CASE WHEN ? = 'accepted' THEN ? ELSE accepted_at END,
      viewed_at = CASE WHEN ? = 'viewed' THEN COALESCE(viewed_at, ?) ELSE viewed_at END
    WHERE id = ? AND status IN (${input.from.map(() => '?').join(',')})
      ${['accepted', 'declined', 'viewed'].includes(input.to) ? 'AND (expires_at IS NULL OR expires_at > ?)' : ''}
    RETURNING id`).bind(input.to, at, input.to, at, input.to, at, input.to, at, input.id, ...input.from,
      ...(['accepted', 'declined', 'viewed'].includes(input.to) ? [at] : []))];
  if (input.leadId) {
    statements.push(binding.prepare(`UPDATE leads SET stage = ?, updated_at = ? WHERE id = ? AND changes() = 1`)
      .bind(leadStageForProposalStatus(input.to), at, input.leadId));
  }
  statements.push(binding.prepare(`INSERT INTO audit_events (actor_email, action, entity_type, entity_id, data_json, created_at)
    SELECT ?, ?, 'proposal', ?, ?, ? WHERE changes() = 1`)
    .bind(input.actor ?? 'proposal-link-holder', input.actor ? 'proposal.status' : `proposal.${input.to}`, String(input.id), JSON.stringify(input.auditData ?? { leadId: input.leadId }), at));
  const results = await binding.batch(statements);
  return Boolean(results[0].results.length);
}
