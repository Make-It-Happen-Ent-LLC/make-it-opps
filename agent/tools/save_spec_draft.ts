import { defineTool } from "eve/tools";
import { z } from "zod";
import { changes, edit } from "../../lib/editor.ts";

export default defineTool({
  description:
    "Apply edits to the exact version read. Item indexes start at zero. For new posts use blog-<slug> and baseVersion 0.",
  inputSchema: z.strictObject({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    baseVersion: z.number().int().nonnegative(),
    edits: changes,
    note: z.string().max(400),
  }),
  async execute({ slug, baseVersion, edits, note }, ctx) {
    const { staffStore } = await import("../../lib/spec-store.ts");
    const store = staffStore(ctx.session.auth.current?.subject);
    const { title, route, page } = edit(
      await store.read(slug),
      slug,
      baseVersion,
      edits,
    );
    await store.saveDraft(slug, title, route, page, note, baseVersion);
    return {
      slug,
      draftVersion: baseVersion + 1,
      status: "draft saved; not published",
    };
  },
});
