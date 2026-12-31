import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";

export default defineTool({
  description: "Publish the latest draft (version flip; site updates without redeploy)",
  inputSchema: z.strictObject({ slug: z.string(), version: z.number().int().positive() }),
  approval: always(),
  async execute({ slug, version }, ctx) {
    const { staffStore } = await import("../../lib/spec-store.ts");
    const specStore = staffStore(ctx.session.auth.current?.subject);
    const { publishedSpec } = await import("../../lib/store.ts");
    const doc = await specStore.publish(slug, version);
    return { slug, publishedVersion: publishedSpec(doc)?.version, status: "published" };
  },
});
