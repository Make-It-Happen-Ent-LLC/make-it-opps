// DJ YS standalone product catalog. Specs are authoritative in the DJ YS
// product database in production; this local preview uses JSON files behind
// the same SpecStore interface (lib/store.ts).
import { defineCatalog } from "@json-render/core";
import { schema } from "@json-render/react/schema";
import { z } from "zod";
import entries from "./catalog-entries.json" with { type: "json" };

export const itemSchema = z.strictObject({
  title: z.string(),
  body: z.string().nullable(),
  href: z.string().nullable(),
  image: z.string().nullable(),
  imageAlt: z.string().nullable(),
});

// Typed props extracted from source signatures (see catalog-entries.json
// propsSignature per entry): headline/body/media/cta/items plus the named
// source props (direction, tone, kind, context, routeKey, initialEventType,
// eventLabel, activePath, brand, label, captions, mobileSrc, category...).
export const sectionProps = z.strictObject({
  eyebrow: z.string().nullable(),
  headline: z.string().nullable(),
  body: z.string().nullable(),
  mediaSrc: z.string().nullable(),
  mediaAlt: z.string().nullable(),
  poster: z.string().nullable(),
  ctaLabel: z.string().nullable(),
  ctaHref: z.string().nullable(),
  items: z.array(itemSchema).nullable(),
  variant: z.string().nullable(),
  direction: z.enum(["up-right", "down"]).nullable(),
  tone: z.string().nullable(),
  kind: z.enum(["corporate", "mix"]).nullable(),
  context: z.enum(["wedding", "corporate"]).nullable(),
  routeKey: z.string().nullable(),
  initialEventType: z.string().nullable(),
  eventLabel: z.string().nullable(),
  activePath: z.string().nullable(),
  brand: z.enum(["mih", "djys"]).nullable(),
  label: z.string().nullable(),
  captions: z.string().nullable(),
  mobileSrc: z.string().nullable(),
  category: z.string().nullable(),
  showCredentialAssets: z.boolean().nullable(),
  progress: z.number().min(0).max(1).nullable(),
});
export type SectionProps = z.infer<typeof sectionProps>;
export const emptyProps: SectionProps = Object.fromEntries(
  Object.keys(sectionProps.shape).map((k) => [k, null]),
) as SectionProps;
export const props = (p: Partial<SectionProps>): SectionProps => ({ ...emptyProps, ...p });

export type CatalogEntry = (typeof entries)[number];
export const catalogEntries = entries as CatalogEntry[];
export const MEDIA_COMPONENTS = ["MediaImage", "MediaVideo", "MediaAudio", "MediaGallery"] as const;

const components: Record<string, { props: typeof sectionProps; slots: string[]; description: string }> = {};
for (const e of catalogEntries) {
  components[e.name] = {
    props: sectionProps,
    slots: ["default"],
    description: `${e.type} from ${e.sourcePath}; source props: ${e.propsSignature}${e.island ? "; heavy canvas/shader rendered as media/poster island in preview" : ""}`,
  };
}
for (const m of MEDIA_COMPONENTS) {
  components[m] = { props: sectionProps, slots: ["default"], description: `Media primitive (${m}); mediaSrc references lib/media-registry.json serveUrl` };
}

export const catalog = defineCatalog(schema, { components, actions: {} });
export const catalogComponentNames = Object.keys(components);
