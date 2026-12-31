import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  description: "Read a spec (draft if present, else published)",
  inputSchema: z.strictObject({
    slug: z.string(),
    photoSearch: z.string().optional(),
  }),
  async execute({ slug, photoSearch }, ctx) {
    const { staffStore } = await import("../../lib/spec-store.ts");
    const specStore = staffStore(ctx.session.auth.current?.subject);
    const { draftSpec } = await import("../../lib/store.ts");
    const doc = await specStore.read(slug);
    if (!doc) return { error: `unknown spec ${slug}` };
    const v = draftSpec(doc);
    const { findPhotos } = await import("../../lib/editor.ts");
    const { resolveMediaUrl } = await import("../../lib/media-url.ts");
    return {
      slug,
      photos:
        photoSearch === undefined
          ? undefined
          : findPhotos(photoSearch).map((key) => ({
              key,
              url: resolveMediaUrl(key),
            })),
      history: doc.versions.map((v) => v.version),
      version: v?.version,
      status: v?.status,
      spec: v?.spec,
    };
  },
});
