// Server-renderable implementations for every catalog entry. Semantic HTML,
// alt/aria, lazy media. Heavy canvas/shader source components are documented
// media/poster islands (data-island="poster") in this local preview.
import { CinemaHome, WorldSelector } from "./cinema/CinemaHome.tsx";
import { ShaderField } from "./cinema/ShaderField.tsx";
import React from "react";
import { catalogEntries, MEDIA_COMPONENTS, type SectionProps } from "./catalog.ts";
import { NavIsland, GalleryIsland, AccordionIsland } from "./islands.ts";
import { resolveMediaUrl, mediaSource } from "./media-url.ts";
const h = React.createElement;
type Ctx = { props: SectionProps; children?: React.ReactNode };

const NAV = [
  { title: "Home", href: "/" }, { title: "Weddings", href: "/weddings" },
  { title: "Corporate", href: "/corporate" }, { title: "Media", href: "/media" },
  { title: "Blog", href: "/blog" }, { title: "Booking", href: "/booking" },
];
const items = (p: SectionProps) => p.items ?? [];
function head(p: SectionProps, level = 2) {
  return [
    p.eyebrow ? h("p", { key: "e", className: "eyebrow" }, p.eyebrow) : null,
    p.headline ? h(`h${level}`, { key: "h" }, p.headline) : null,
    p.body ? h("p", { key: "b", className: "lede" }, p.body) : null,
  ];
}
function media(p: SectionProps) {
  if (!p.mediaSrc) return null;
  const src = resolveMediaUrl(p.mediaSrc);
  const poster = resolveMediaUrl(p.poster);
  const pathOnly = p.mediaSrc.split("?")[0];
  if (/\.(mp4|webm)$/.test(pathOnly))
    // With a mobile variant, omit src so <source media> selection applies.
    return h("video", { key: "m", src: p.mobileSrc ? undefined : src, poster, controls: true, preload: "none", playsInline: true, "data-media-source": mediaSource, "aria-label": p.mediaAlt ?? p.headline ?? "Video" },
      p.mobileSrc ? h("source", { key: "mobile", src: resolveMediaUrl(p.mobileSrc), media: "(max-width: 720px)" }) : null,
      p.mobileSrc ? h("source", { key: "desktop", src }) : null,
      p.captions ? h("track", { key: "captions", kind: "captions", src: resolveMediaUrl(p.captions), srcLang: "en", label: "English" }) : null);
  if (/\.(mp3|wav|m4a)$/.test(pathOnly))
    return h("audio", { key: "m", src, controls: true, preload: "none", "data-media-source": mediaSource, "aria-label": p.mediaAlt ?? "Audio" });
  return h("img", { key: "m", src, srcSet: p.mobileSrc ? `${resolveMediaUrl(p.mobileSrc)} 720w, ${src} 1600w` : undefined, sizes: p.mobileSrc ? "(max-width: 720px) 100vw, 1600px" : undefined, alt: p.mediaAlt ?? "", loading: "lazy", decoding: "async", "data-media-source": mediaSource });
}
function cta(p: SectionProps) {
  return p.ctaLabel && p.ctaHref ? h("a", { key: "c", className: "cta", href: p.ctaHref }, p.ctaLabel) : null;
}
function cards(p: SectionProps) {
  const list = items(p);
  if (!list.length) return null;
  return h("ul", { key: "i", className: "cards" }, list.map((i) =>
    h("li", { key: i.title },
      i.image ? h("img", { src: resolveMediaUrl(i.image), alt: i.imageAlt ?? "", loading: "lazy", decoding: "async", "data-media-source": mediaSource }) : null,
      h("h3", null, i.href ? h("a", { href: i.href }, i.title) : i.title),
      i.body ? h("p", null, i.body) : null)));
}
const section = (name: string, level = 2) => ({ props: p, children }: Ctx) =>
  h("section", { className: "section", "data-component": name }, ...head(p, level), media(p), cards(p), cta(p), children);

function booking(name: string) {
  return ({ props: p, children }: Ctx) => h("section", { className: "section booking", "data-component": name, id: "availability" },
    ...head(p),
    h("form", { method: "get", action: "/booking", "aria-label": p.headline ?? "Check availability" },
      h("label", null, "Event type", h("select", { name: "event", defaultValue: p.initialEventType ?? "" },
        h("option", { value: "" }, "Choose…"), h("option", { value: "wedding" }, "Wedding"),
        h("option", { value: "corporate" }, "Corporate"), h("option", { value: "live" }, "Live / arena"))),
      h("label", null, "Event date", h("input", { name: "date", type: "date" })),
      h("label", null, "City / venue", h("input", { name: "venue", type: "text", autoComplete: "off" })),
      h("button", { type: "submit" }, p.ctaLabel ?? "Check your date"),
      h("p", { className: "note" }, "Local preview: this form does not submit or store customer data.")),
    children);
}

const special: Record<string, (c: Ctx) => React.ReactNode> = {
  SiteHeader: ({ props: p }) => h("header", { className: "site-header", "data-component": "SiteHeader" },
    h("a", { className: "brand", href: "/", "aria-label": "DJ YS home" }, "DJ YS"),
    h(NavIsland, { items: items(p).length ? items(p) : NAV, activePath: p.activePath })),
  SiteFooter: ({ props: p }) => h("footer", { className: "site-footer", "data-component": "SiteFooter" },
    h("p", null, p.body ?? "DJ YS — Make It Happen Entertainment, Minneapolis–St. Paul."),
    h("nav", { "aria-label": "Footer" }, NAV.map((n) => h("a", { key: n.href, href: n.href }, n.title)))),
  PhotoGallery: ({ props: p }) => h("section", { className: "section", "data-component": "PhotoGallery" }, ...head(p),
    items(p).length ? h(GalleryIsland, { items: items(p), label: p.headline ?? "Photo gallery" }) : media(p)),
  MediaArchive: ({ props: p }) => h("section", { className: "section", "data-component": "MediaArchive" }, ...head(p), cards(p)),
  MediaGallery: ({ props: p }) => h("section", { className: "section", "data-component": "MediaGallery" }, ...head(p),
    items(p).length ? h(GalleryIsland, { items: items(p), label: p.headline ?? "Gallery" }) : null),
  PressFacts: ({ props: p }) => h("section", { className: "section", "data-component": "PressFacts" }, ...head(p),
    items(p).length ? h(AccordionIsland, { items: items(p) }) : null),
  PublishedCredentials: ({ props: p }) => h("section", { className: "section", "data-component": "PublishedCredentials" }, ...head(p),
    items(p).length ? h(AccordionIsland, { items: items(p) }) : cards(p)),
  CredentialMarquee: ({ props: p }) => h("section", { className: "marquee", "data-component": "CredentialMarquee", "aria-label": p.headline ?? "Credentials" },
    h("ul", null, items(p).map((i) => h("li", { key: i.title }, i.title)))),
  DjysCareerTimeline: ({ props: p }) => h("section", { className: "section", "data-component": "DjysCareerTimeline" }, ...head(p),
    h("ol", { className: "timeline" }, items(p).map((i) => h("li", { key: i.title }, h("h3", null, i.title), i.body ? h("p", null, i.body) : null)))),
  AvailabilityForm: booking("AvailabilityForm"),
  CompactPublicInquiry: booking("CompactPublicInquiry"),
  RoomsBookingAssist: booking("RoomsBookingAssist"),
  BookingDecisionAssist: ({ props: p }) => h("section", { className: "section", "data-component": "BookingDecisionAssist" }, ...head(p), cards(p), cta(p)),
  CinemaHome: ({ props: p }) => h(CinemaHome, { p: {...p, mediaSrc: resolveMediaUrl(p.mediaSrc) ?? null, poster: resolveMediaUrl(p.poster) ?? null} }),
  WorldSelector: ({ props: p }) => h(WorldSelector, { p: {...p, items: items(p).map(i=>({...i,image:resolveMediaUrl(i.image) ?? null}))} }),
  ShaderField: ({props:p}) => h("section",{className:"atmosphere","data-component":"ShaderField"},media(p),h(ShaderField,{tone:"gold"}),...head(p)),
  WeddingsContent: section("WeddingsContent", 1),
  CorporateContent: section("CorporateContent", 1),
  ArrowMark: ({ props: p }) => h("span", { "aria-hidden": true, "data-component": "ArrowMark" }, p.direction === "down" ? "↓" : "↗"),
  HeroVideo: ({ props: p }) => h("figure", { className: "hero-media", "data-component": "HeroVideo" }, media(p)),
  MediaImage: ({ props: p }) => h("figure", { "data-component": "MediaImage" }, media(p), p.body ? h("figcaption", null, p.body) : null),
  MediaVideo: ({ props: p }) => h("figure", { "data-component": "MediaVideo" }, media(p), p.body ? h("figcaption", null, p.body) : null),
  MediaAudio: ({ props: p }) => h("figure", { "data-component": "MediaAudio" }, media(p), p.body ? h("figcaption", null, p.body) : null),
  ResponsiveImage: ({ props: p }) => media(p),
  RootLayout: ({ children }: Ctx) => h("div", { className: "page", "data-component": "RootLayout" }, children),
  HomePage: ({ props: p, children }: Ctx) => h("main", { "data-component": "HomePage" }, ...head(p, 1), media(p), children),
  BlogPostPage: ({ props: p, children }: Ctx) => h("article", { className: "section prose", "data-component": "BlogPostPage" }, ...head(p, 1), media(p), cards(p), children),
  NotFound: ({ props: p }) => h("main", { className: "section", "data-component": "NotFound" }, h("h1", null, p.headline ?? "Not found"), h("p", null, p.body ?? ""), cta(p)),
  ErrorPage: ({ props: p }) => h("main", { className: "section", role: "alert", "data-component": "ErrorPage" }, h("h1", null, p.headline ?? "Something went wrong"), h("p", null, p.body ?? "")),
  GlobalError: ({ props: p }) => h("main", { className: "section", role: "alert", "data-component": "GlobalError" }, h("h1", null, p.headline ?? "Something went wrong")),
  // Non-visual source components: honest no-op markers, never fake UI.
  ConversionEvents: () => h("span", { hidden: true, "data-component": "ConversionEvents" }),
  SiteAnalytics: () => h("span", { hidden: true, "data-component": "SiteAnalytics" }),
  RoomContext: () => h("span", { hidden: true, "data-component": "RoomContext" }),
  CanvasErrorBoundary: ({ children }: Ctx) => h(React.Fragment, null, children),
  PublicMotion: ({ children }: Ctx) => h(React.Fragment, null, children),
};

export const serverComponents: Record<string, (c: Ctx) => React.ReactNode> = {};
for (const e of catalogEntries) {
  if (special[e.name]) { serverComponents[e.name] = special[e.name]; continue; }
  if (e.island === "poster") {
    // Heavy three.js/shader/canvas: poster/media island, documented in catalog.
    serverComponents[e.name] = ({ props: p, children }: Ctx) =>
      h("figure", { className: "island", "data-component": e.name, "data-island": "poster", "aria-label": p.headline ?? e.name },
        media(p) ?? h("div", { className: "island-fallback", role: "img", "aria-label": p.mediaAlt ?? `${e.name} poster` }, e.name),
        p.headline ? h("figcaption", null, p.headline) : null, children);
    continue;
  }
  serverComponents[e.name] = section(e.name, e.type === "page" ? 1 : 2);
}
for (const m of MEDIA_COMPONENTS) if (!serverComponents[m]) serverComponents[m] = section(m);
