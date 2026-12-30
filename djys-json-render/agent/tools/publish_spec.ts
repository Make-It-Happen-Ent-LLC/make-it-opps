import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";

export default defineTool({
  description: "Publish the latest draft (version flip; site updates without redeploy)",
  inputSchema: z.strictObject({ slug: z.string() }),
  approval: always(),
  async execute({ slug }) {
    const { specStore } = await import("../../lib/spec-store.ts");
    const { publishedSpec } = await import("../../lib/store.ts");
    const doc = await specStore.publish(slug);
    return { slug, publishedVersion: publishedSpec(doc)?.version, status: "published" };
  },
});
