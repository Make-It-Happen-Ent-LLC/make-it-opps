import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  description: "List page specs with draft/published versions",
  inputSchema: z.strictObject({}),
  async execute(_input, ctx) {
    const { staffStore } = await import("../../lib/spec-store.ts");
    const specStore = staffStore(ctx.session.auth.current?.subject);
    const { publishedSpec, draftSpec } = await import("../../lib/store.ts");
    return (await specStore.list()).map((d) => ({
      slug: d.slug, title: d.title, route: d.route,
      published: publishedSpec(d)?.version, draft: draftSpec(d)?.version,
    }));
  },
});
