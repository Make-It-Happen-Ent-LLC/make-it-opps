type AuditMetadata = Record<string, string | number | boolean | null | undefined>;
export type McpAuditActor = { email: string; role: string; tokenId?: string };

function compactMetadata(metadata: AuditMetadata): string {
  const safe: Record<string, string | number | boolean | null> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (value === undefined) continue;
    safe[key.slice(0, 64)] = typeof value === "string" ? value.slice(0, 240) : value;
  }
  return JSON.stringify(safe);
}

export function prepareMcpAuditEvent(
  db: D1Database,
  identity: McpAuditActor,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: AuditMetadata = {},
  onlyWhenChanged = false,
): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO audit_events (actor_email, action, entity_type, entity_id, data_json, created_at)
       ${onlyWhenChanged ? 'SELECT ?, ?, ?, ?, ?, ? WHERE changes() = 1' : 'VALUES (?, ?, ?, ?, ?, ?)'}`,
    )
    .bind(
      identity.email,
      action.slice(0, 120),
      entityType.slice(0, 80),
      entityId?.slice(0, 160) ?? null,
      compactMetadata({ role: identity.role, tokenId: identity.tokenId, ...metadata }),
      new Date().toISOString(),
    );
}

export async function writeMcpAuditEvent(
  db: D1Database,
  identity: McpAuditActor,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: AuditMetadata = {},
): Promise<number> {
  const result = await prepareMcpAuditEvent(db, identity, action, entityType, entityId, metadata).run();

  if (!result.success) throw new Error("MCP audit persistence failed.");
  return Number(result.meta.last_row_id ?? 0);
}
