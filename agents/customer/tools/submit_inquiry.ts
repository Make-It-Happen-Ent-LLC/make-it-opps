import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";
import { getNeonDb } from "../../../db/neon.ts";
import { incrementNeonRateLimit } from "../../../lib/neon-rate-limit.ts";
import { persistNeonInquiry } from "../../../lib/neon-inquiries.ts";
import { requireEveCustomer } from "../../../lib/eve-access.ts";

export default defineTool({
  description: "Submit a non-binding DJ YS booking inquiry to the real CRM. MUST request visitor approval before storing any contact details.",
  inputSchema: z.object({
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().max(100).optional(),
    email: z.email().max(200),
    eventType: z.string().trim().min(2).max(100),
    eventDate: z.iso.date().optional(),
    venue: z.string().max(200).optional(),
    details: z.string().max(2000).optional(),
  }),
  approval: always(),
  async execute(input, ctx) {
    const visitor = requireEveCustomer(ctx);
    if (process.env.VERCEL_ENV === "preview") throw new Error("Use the standard booking form. Eve cannot create inquiries in this preview.");
    const db = getNeonDb();
    const windowMs = 24 * 60 * 60 * 1000;
    const windowId = Math.floor(Date.now() / windowMs);
    const count = await incrementNeonRateLimit(db, `eve-inquiries:${visitor}:${windowId}`,
      new Date(windowId * windowMs).toISOString());
    if (count > 5) throw new Error("The daily inquiry limit was reached. Please use the contact form or contact the DJ YS team.");

    const result = await persistNeonInquiry(db, {
      ...input,
      source: "Eve concierge",
      sourcePage: "/eve/customer",
      submissionKey: `eve:${ctx.session.id}:${ctx.session.turn.id}`,
    });
    return {
      saved: true,
      reference: `inquiry #${result.leadId}`,
      duplicate: result.duplicate,
      status: "Submitted for staff review, not yet booked or confirmed.",
    };
  },
});
