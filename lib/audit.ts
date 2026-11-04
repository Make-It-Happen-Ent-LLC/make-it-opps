import { getDb } from "@/db";
import { auditEvents } from "@/db/schema";

export async function recordAudit(input: {
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string | number | null;
  data?: unknown;
}) {
  const db = getDb();
  await db.insert(auditEvents).values({
    actorEmail: input.actorEmail,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId == null ? null : String(input.entityId),
    dataJson: JSON.stringify(input.data ?? {}),
  });
}
