import { defineTool } from "eve/tools";
import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import { getNeonDb } from "../../../db/neon.ts";
import { packages } from "../../../db/neon-schema.ts";
import { requireEveCustomer } from "../../../lib/eve-access.ts";

export default defineTool({
  description: "Find publicly available DJ YS service package descriptions and standard starting prices. A package is not a binding quote.",
  inputSchema: z.object({ audience: z.string().max(80).optional() }),
  async execute({ audience }, ctx) {
    requireEveCustomer(ctx);
    const rows = await getNeonDb().select({
      name: packages.name, description: packages.description,
      audience: packages.audience, baseAmountCents: packages.baseAmountCents,
    }).from(packages).where(eq(packages.active, 1)).orderBy(asc(packages.id)).limit(40);
    const filtered = audience
      ? rows.filter((row) => row.audience.toLowerCase().includes(audience.toLowerCase()))
      : rows;
    return {
      packages: filtered.map((row) => ({
        name: row.name, description: row.description, audience: row.audience,
        startingPriceUSD: row.baseAmountCents > 0 ? row.baseAmountCents / 100 : null,
      })),
      note: "All event dates, final scope, and total prices require confirmation from the DJ YS team.",
    };
  },
});
