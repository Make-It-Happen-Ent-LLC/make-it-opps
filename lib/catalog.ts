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

// Per-component prop schemas (closes the shared-schema gap): every catalog
// entry allows non-null values only on its own prop subset. Keys outside the
// subset must be null/absent, so existing Neon/file specs (full 25-key props
// objects with nulls) stay valid while Eve/editor writes that set an
// irrelevant prop on a component now fail validation. Unknown keys still
// fail (strictObject).
export type PropKey = keyof SectionProps;
const CONTENT: PropKey[] = ["eyebrow", "headline", "body", "mediaSrc", "mediaAlt", "poster", "ctaLabel", "ctaHref", "items", "variant"];
const SOURCE_KEYS: PropKey[] = ["direction", "tone", "kind", "context", "routeKey", "initialEventType", "eventLabel", "activePath", "brand", "label", "captions", "mobileSrc", "category", "showCredentialAssets", "progress"];
const NO_CONTENT = new Set(["ConversionEvents", "SiteAnalytics", "RoomContext", "RootLayout", "CanvasErrorBoundary", "PublicMotion", "ScrollController", "RoomPicker", "MonogramCanvas", "DeltaMatte"]);
const OVERRIDES: Record<string, PropKey[]> = {
  SiteHeader: ["activePath", "eventLabel", "items", "variant"],
  SiteFooter: ["body", "eventLabel", "items", "variant"],
  ArrowMark: ["direction"],
  AvailabilityForm: ["eyebrow", "headline", "body", "ctaLabel", "initialEventType", "showCredentialAssets", "variant"],
  CompactPublicInquiry: ["eyebrow", "headline", "body", "ctaLabel", "initialEventType", "variant"],
  RoomsBookingAssist: ["eyebrow", "headline", "body", "ctaLabel", "initialEventType", "variant"],
  BookingDecisionAssist: ["eyebrow", "headline", "body", "items", "ctaLabel", "ctaHref"],
  ErrorPage: ["headline", "body", "ctaLabel", "ctaHref"],
  GlobalError: ["headline", "body", "ctaLabel", "ctaHref"],
  NotFound: ["headline", "body", "ctaLabel", "ctaHref"],
  ThankYou: ["eyebrow", "headline", "body", "ctaLabel", "ctaHref"],
  MediaImage: ["headline", "body", "mediaSrc", "mediaAlt", "mobileSrc"],
  MediaVideo: ["headline", "body", "mediaSrc", "mediaAlt", "poster", "mobileSrc", "captions", "label"],
  MediaAudio: ["headline", "body", "mediaSrc", "mediaAlt", "label"],
  MediaGallery: ["headline", "body", "items", "label"],
};
export function componentPropKeys(entry: { name: string; propsSignature?: string }): PropKey[] {
  if (OVERRIDES[entry.name]) return OVERRIDES[entry.name];
  if (NO_CONTENT.has(entry.name)) return [];
  const keys = new Set<PropKey>(CONTENT);
  // Named source props from the extracted signature (e.g. context, kind).
  for (const k of SOURCE_KEYS) if (new RegExp(`\\b${k}\\b`).test(entry.propsSignature ?? "")) keys.add(k);
  return [...keys];
}
export const catalogPropKeys: Record<string, PropKey[]> = {};
function propsSchemaFor(name: string, allowed: PropKey[]) {
  catalogPropKeys[name] = allowed;
  const shape: Record<string, z.ZodType> = {};
  for (const k of Object.keys(sectionProps.shape) as PropKey[])
    shape[k] = allowed.includes(k) ? sectionProps.shape[k] : z.null().optional();
  return z.strictObject(shape);
}

export const BOOKING_COMPONENTS = ["AvailabilityForm", "CompactPublicInquiry", "RoomsBookingAssist"] as const;
const components: Record<string, { props: ReturnType<typeof propsSchemaFor>; slots: string[]; events: string[]; description: string }> = {};
for (const e of catalogEntries) {
  components[e.name] = {
    props: propsSchemaFor(e.name, componentPropKeys(e)),
    slots: ["default"],
    events: (BOOKING_COMPONENTS as readonly string[]).includes(e.name) ? ["submit"] : [],
    description: `${e.type} from ${e.sourcePath}; source props: ${e.propsSignature}${e.island ? "; heavy canvas/shader rendered as media/poster island in preview" : ""}`,
  };
}
for (const m of MEDIA_COMPONENTS) {
  components[m] = { props: propsSchemaFor(m, componentPropKeys({ name: m })), slots: ["default"], events: [], description: `Media primitive (${m}); mediaSrc references lib/media-registry.json serveUrl` };
}

// Typed action intents. Specs may bind booking-form `submit` events and
// navigation; handlers live in code (lib/islands.ts BookingFormIsland posts
// to /api/leads), never in spec JSON.
export const catalogActions = {
  navigate: {
    params: z.strictObject({ href: z.string().regex(/^\/(?!\/)/, "internal path only") }),
    description: "Navigate to an internal DJ YS route (e.g. /booking).",
  },
  submitInquiry: {
    params: z.strictObject({
      eventType: z.enum(["wedding", "corporate", "live", "other"]),
      sourcePage: z.string().regex(/^\/(?!\/)/).default("/booking"),
    }),
    description: "Submit a booking inquiry lead to the DJ YS backend via /api/leads.",
  },
};
export const catalog = defineCatalog(schema, { components, actions: catalogActions });
export const catalogComponentNames = Object.keys(components);
export const catalogActionNames = Object.keys(catalogActions);
