import { defineTool } from "eve/tools";
import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import { getNeonDb } from "../../../db/neon.ts";
import { tasks, leads, auditEvents } from "../../../db/neon-schema.ts";
import { requireEveStaff } from "../../../lib/eve-access.ts";

export default defineTool({
  description: "Create a real, internal DJ YS CRM follow-up task and audit record. Does not send messages externally.",
  inputSchema: z.object({
    leadId: z.number().int().positive(),
    title: z.string().trim().min(3).max(200),
    description: z.string().trim().max(2000).optional(),
    dueAt: z.iso.datetime().optional(),
  }),
  async execute(input, ctx) {
    const staff = await requireEveStaff(ctx, "task.write");
    const db = getNeonDb();
    const submissionKey = `eve-task:${ctx.session.id}:${ctx.session.turn.id}:${input.leadId}`;
    const [prior] = await db.select({ entityId: auditEvents.entityId }).from(auditEvents)
      .where(and(eq(auditEvents.actorEmail, staff.email), eq(auditEvents.action, "eve.task.create"),
        sql`${auditEvents.dataJson}::jsonb ->> 'submissionKey' = ${submissionKey}`)).limit(1);
    if (prior) return { saved: true, duplicate: true, taskId: prior.entityId };

    const task = await db.transaction(async (tx) => {
      const [lead] = await tx.select({ id: leads.id }).from(leads)
        .where(eq(leads.id, input.leadId)).limit(1);
      if (!lead) throw new Error("The requested DJ YS lead was not found.");
      const [row] = await tx.insert(tasks).values({
        leadId: lead.id,
        title: input.title,
        description: input.description ?? null,
        dueAt: input.dueAt ?? null,
        priority: "normal",
        status: "open",
        assigneeEmail: staff.email,
      }).returning({ id: tasks.id });
      await tx.insert(auditEvents).values({
        actorEmail: staff.email, action: "eve.task.create", entityType: "task",
        entityId: String(row.id), dataJson: JSON.stringify({ ...input, submissionKey }),
      });
      return row;
    });
    return { saved: true, taskId: task.id, leadId: input.leadId, status: "Open internal follow-up task" };
  },
});
