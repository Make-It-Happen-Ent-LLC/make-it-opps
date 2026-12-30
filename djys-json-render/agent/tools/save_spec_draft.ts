import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  description: "Save a new draft version of a page spec (catalog-validated; not published)",
  inputSchema: z.strictObject({
    slug: z.string(), title: z.string(), route: z.string(),
    spec: z.unknown(), note: z.string(),
  }),
  async execute({ slug, title, route, spec, note }) {
    const { specStore } = await import("../../lib/spec-store.ts");
    const { draftSpec } = await import("../../lib/store.ts");
    const doc = await specStore.saveDraft(slug, title, route, spec, note);
    return { slug, draftVersion: draftSpec(doc)?.version, status: "draft saved; not published" };
  },
});
