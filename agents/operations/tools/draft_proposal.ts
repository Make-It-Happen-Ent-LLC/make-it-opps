import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";
import { getNeonDb } from "../../../db/neon.ts";
import { requireEveStaff } from "../../../lib/eve-access.ts";
import { runNeonAdminCommand } from "../../../lib/neon-admin-command.ts";

export default defineTool({
  description: "Create an auditable draft proposal using an existing active DJ YS package and its trusted price. Human approval is required; never send or accept it automatically.",
  inputSchema: z.object({
    leadId: z.number().int().positive(),
    packageId: z.number().int().positive(),
    expiresAt: z.iso.datetime().optional(),
  }),
  approval: always(),
  async execute(input, ctx) {
    const staff = await requireEveStaff(ctx, "proposal.write");
    const response = await runNeonAdminCommand(getNeonDb(), staff, {
      type: "proposal.create",
      ...input,
      submissionKey: `eve-proposal:${ctx.session.id}:${ctx.session.turn.id}`,
    }, process.env.PUBLIC_SITE_URL ?? "https://preview.invalid");
    if (!response.ok) {
      const failure = await response.json().catch(() => ({})) as { error?: string };
      throw new Error(failure.error ?? "DJ YS proposal creation failed.");
    }
    const saved = await response.json() as { result?: { id?: number }; duplicate?: boolean };
    return {
      saved: true,
      proposalId: saved.result?.id ?? null,
      duplicate: Boolean(saved.duplicate),
      status: "Draft only. Not sent, signed, or accepted.",
    };
  },
});
