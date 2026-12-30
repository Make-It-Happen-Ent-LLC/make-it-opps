"use client";
// UI SDK behavior islands (nav / gallery carousel / accordion), unstyled
// behaviors styled by app/globals.css data-slot rules. createElement (no JSX)
// so the node render-proof can import the same registry.
import React from "react";
import { resolveMediaUrl, mediaSource } from "./media-url.ts";
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CarouselViewport } from "@ui-sdk/react/carousel";
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from "@ui-sdk/react/navigation-menu";
const h = React.createElement;
export type IslandItem = { title: string; body?: string | null; href?: string | null; image?: string | null; imageAlt?: string | null };

export function NavIsland({ items, activePath }: { items: IslandItem[]; activePath?: string | null }) {
  return h(NavigationMenu, { "aria-label": "Primary" } as never,
    h(NavigationMenuList, null, items.map((i) =>
      h(NavigationMenuItem, { key: i.href ?? i.title } as never,
        h(NavigationMenuLink, { href: i.href ?? "#", "aria-current": activePath === i.href ? "page" : undefined } as never, i.title)))));
}
export function GalleryIsland({ items, label }: { items: IslandItem[]; label: string }) {
  return h(Carousel, { "aria-label": label } as never,
    h("div", { className: "carousel-row" },
      h(CarouselPrevious, { "aria-label": "Previous slide" } as never, "‹"),
      h(CarouselViewport, null, h(CarouselContent, null, items.map((i) =>
        h(CarouselItem, { key: i.title } as never,
          h("figure", null, i.image ? h("img", { src: resolveMediaUrl(i.image), alt: i.imageAlt ?? i.title, loading: "lazy", decoding: "async", "data-media-source": mediaSource }) : null,
            h("figcaption", null, i.title)))))),
      h(CarouselNext, { "aria-label": "Next slide" } as never, "›")));
}
export function AccordionIsland({ items }: { items: IslandItem[] }) {
  return h(Accordion, { defaultValue: items[0] ? [items[0].title] : [] } as never,
    items.map((i) => h(AccordionItem, { key: i.title, value: i.title } as never,
      h(AccordionHeader, null, h(AccordionTrigger, null, i.title)),
      h(AccordionPanel, null, h("p", null, i.body ?? "")))));
}
