import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  description: "Read a spec (draft if present, else published)",
  inputSchema: z.strictObject({ slug: z.string() }),
  async execute({ slug }, ctx) {
    const { staffStore } = await import("../../lib/spec-store.ts");
    const specStore = staffStore(ctx.session.auth.current?.subject);
    const { draftSpec } = await import("../../lib/store.ts");
    const doc = await specStore.read(slug);
    if (!doc) return { error: `unknown spec ${slug}` };
    const v = draftSpec(doc);
    return { slug, version: v?.version, status: v?.status, spec: v?.spec };
  },
});
