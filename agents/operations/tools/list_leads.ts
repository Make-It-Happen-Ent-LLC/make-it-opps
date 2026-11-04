import { defineTool } from "eve/tools";
import { z } from "zod";
import { desc } from "drizzle-orm";
import { getNeonDb } from "../../../db/neon.ts";
import { leads } from "../../../db/neon-schema.ts";
import { requireEveStaff } from "../../../lib/eve-access.ts";

export default defineTool({
  description: "Read current DJ YS sales inquiries as authorized staff; returns real CRM data with no customer financial details.",
  inputSchema: z.object({ limit: z.number().int().min(1).max(50).default(20) }),
  async execute({ limit }, ctx) {
    await requireEveStaff(ctx, "snapshot.sales");
    const rows = await getNeonDb().select({
      id: leads.id, eventType: leads.eventType, eventDate: leads.eventDate,
      stage: leads.stage, priority: leads.priority, ownerEmail: leads.ownerEmail,
      nextActionAt: leads.nextActionAt,
    }).from(leads).orderBy(desc(leads.id)).limit(limit);
    return { leads: rows, count: rows.length, source: "DJ YS Neon CRM" };
  },
});
