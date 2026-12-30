import { z } from "zod";
import { props, type SectionProps } from "./catalog.ts";
import { assertValidSpec, draftSpec, type SpecDoc } from "./store.ts";
import media from "./media-registry.json" with { type: "json" };

const text = z.string().trim().min(1);
const section = text;
const item = z.number().int().nonnegative();
export const changes = z
  .array(
    z.discriminatedUnion("action", [
      z.strictObject({
        action: z.literal("copy"),
        section,
        field: z.enum(["headline", "eyebrow", "body", "ctaLabel"]),
        value: text.max(16000),
      }),
      z.strictObject({
        action: z.literal("card"),
        section,
        item,
        field: z.enum(["title", "body"]),
        value: text.max(1800),
      }),
      z.strictObject({
        action: z.literal("photo"),
        section,
        item: item.nullable(),
        photo: text,
        alt: text.max(250),
      }),
      z.strictObject({ action: z.literal("move"), section, before: text }),
      z.strictObject({
        action: z.literal("package"),
        title: text.max(80),
        details: text.max(800),
      }),
      z.strictObject({
        action: z.literal("post"),
        title: text.max(140),
        body: text.max(16000),
      }),
      z.strictObject({
        action: z.literal("restore"),
        version: z.number().int().positive(),
      }),
    ]),
  )
  .min(1)
  .max(20);

const photos = media.filter(
  (m) => m.r2Url && /^(jpg|jpeg|webp|png|avif)$/i.test(m.ext),
);
export function findPhotos(term: string) {
  return photos
    .filter((m) => m.serveUrl?.toLowerCase().includes(term.toLowerCase()))
    .map((m) => m.serveUrl)
    .slice(0, 24);
}
export type Page = {
  root: string;
  elements: Record<
    string,
    { type: string; props: SectionProps; children?: string[] }
  >;
};

export function edit(
  doc: SpecDoc | null,
  slug: string,
  base: number,
  edits: z.infer<typeof changes>,
) {
  const latest = doc && draftSpec(doc);
  if ((latest?.version ?? 0) !== base)
    throw Error("Page changed. Read it again.");
  const first = edits[0];
  let page = structuredClone(latest?.spec) as Page;
  let title = doc?.title;
  if (
    !doc &&
    first.action === "post" &&
    /^blog-[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
  ) {
    title = first.title;
    page = {
      root: "root",
      elements: {
        root: {
          type: "RootLayout",
          props: props({}),
          children: ["header", "post", "footer"],
        },
        header: {
          children: [],
          type: "SiteHeader",
          props: props({ activePath: "/blog" }),
        },
        post: {
          type: "BlogPostPage",
          children: [],
          props: props({ headline: title, body: first.body }),
        },
        footer: { children: [], type: "SiteFooter", props: props({}) },
      },
    };
  } else if (!doc || !latest)
    throw Error("New posts require a unique blog- slug and post action.");
  if (!title) throw Error("Missing title");
  for (const action of edits) {
    if (action.action === "post") {
      if (doc || action !== first)
        throw Error("Post creation must be first on a new page");
      continue;
    }
    if (action.action === "restore") {
      const old = doc?.versions.find((v) => v.version === action.version);
      if (!old || edits.length !== 1)
        throw Error("Restore one existing version alone");
      page = structuredClone(old.spec) as Page;
      continue;
    }
    const elements = page.elements;
    const order = elements[page.root].children!;
    if (action.action === "package") {
      if (!elements.packages) {
        elements.packages = {
          type: "VerticalEditorial",
          children: [],
          props: props({ headline: "Packages", items: [] }),
        };
        const pos = order.findIndex(
          (id) => id === "book" || elements[id].type === "SiteFooter",
        );
        order.splice(pos < 0 ? order.length : pos, 0, "packages");
      }
      elements.packages.props.items!.push({
        title: action.title,
        body: action.details,
        href: "/booking",
        image: null,
        imageAlt: null,
      });
      continue;
    }
    const id = action.section;
    if (
      !order.includes(id) ||
      ["SiteHeader", "SiteFooter"].includes(elements[id].type)
    )
      throw Error("Choose a content section");
    const p = elements[id].props;
    if (action.action === "move") {
      if (
        id === action.before ||
        !order.includes(action.before) ||
        elements[action.before].type === "SiteHeader"
      )
        throw Error("Invalid destination");
      order.splice(order.indexOf(id), 1);
      order.splice(order.indexOf(action.before), 0, id);
    } else if (action.action === "copy") {
      const limit =
        action.field === "body"
          ? elements[id].type === "CinemaHome"
            ? 100
            : 16000
          : action.field === "headline"
            ? elements[id].type === "CinemaHome"
              ? 65
              : 140
            : 60;
      if (action.value.length > limit)
        throw Error("Shorten this field to " + limit + " characters");
      p[action.field] = action.value;
    } else if (action.action === "photo" && action.item === null) {
      if (!photos.some((m) => m.serveUrl === action.photo))
        throw Error("Choose a public library photo");
      if (/\.(mp4|webm|mp3|wav|m4a)$/i.test(p.mediaSrc ?? ""))
        throw Error("Choose a photo section, not a film or audio track");
      Object.assign(p, {
        mediaSrc: action.photo,
        mediaAlt: action.alt,
        mobileSrc: null,
      });
    } else {
      const card = p.items?.[action.item!];
      if (!card) throw Error("Unknown card");
      if (action.action === "card") card[action.field] = action.value;
      else {
        if (!photos.some((m) => m.serveUrl === action.photo))
          throw Error("Choose a public library photo");
        Object.assign(card, { image: action.photo, imageAlt: action.alt });
      }
    }
  }
  assertValidSpec(page);
  return { title, route: doc?.route ?? "/blog/" + slug.slice(5), page };
}
