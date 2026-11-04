import { getD1Binding } from '@/db';

export class CommandReplayConflict extends Error {}

/** Retry keys are scoped to the authenticated actor and checked against the exact command. */
export async function commandReplay(actor: string, command: { type: string; submissionKey?: string }) {
  if (!command.submissionKey) return null;
  const binding = getD1Binding();
  const ready = await binding.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND name = 'audit_command_retry_unique'").first();
  if (!ready) throw new Error('Retry protection migration has not been applied.');
  const row = await binding.prepare(`SELECT entity_id, data_json FROM audit_events
    WHERE actor_email = ? AND action = ? AND json_extract(data_json, '$.submissionKey') = ? LIMIT 1`)
    .bind(actor, command.type, command.submissionKey).first<{ entity_id: string; data_json: string }>();
  if (!row) return null;
  return { entityId: row.entity_id, matches: JSON.stringify(JSON.parse(row.data_json)) === JSON.stringify(command) };
}

/** Atomic insert + audit, with a retry guard inside the same serialized D1 batch. */
export async function insertAudited(input: {
  table: string; columns: string[]; values: Array<string | number | null>;
  actor: string; entityType: string; entityId?: string; command: { type: string; submissionKey?: string };
}) {
  const binding = getD1Binding();
  const results = await binding.batch<{ id: number }>([
    binding.prepare(`INSERT INTO ${input.table} (${input.columns.join(', ')}) SELECT ${input.values.map(() => '?').join(', ')}
      WHERE ? IS NULL OR NOT EXISTS (SELECT 1 FROM audit_events WHERE actor_email = ? AND action = ? AND json_extract(data_json, '$.submissionKey') = ?)
      RETURNING id`)
      .bind(...input.values, input.command.submissionKey ?? null, input.actor, input.command.type, input.command.submissionKey ?? null),
    binding.prepare(`INSERT INTO audit_events (actor_email, action, entity_type, entity_id, data_json)
      SELECT ?, ?, ?, COALESCE(?, CAST(last_insert_rowid() AS TEXT)), ? WHERE changes() = 1`)
      .bind(input.actor, input.command.type, input.entityType, input.entityId ?? null, JSON.stringify(input.command)),
  ]);
  const id = results[0].results[0]?.id;
  if (id === undefined) {
    const replay = await commandReplay(input.actor, input.command);
    if (replay && !replay.matches) throw new CommandReplayConflict('Retry key does not match this update.');
  }
  return id;
}
