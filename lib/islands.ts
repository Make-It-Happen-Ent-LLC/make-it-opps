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

// Booking inquiry form: posts to /api/leads (render.leads via Data API anon
// insert). Honest states — success only on 201, error text from the route
// otherwise; never fakes a submission.
export function BookingFormIsland({ initialEventType, ctaLabel, label }: {
  initialEventType?: string | null; ctaLabel?: string | null; label: string;
}) {
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = React.useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending"); setError("");
    const f = new FormData(e.currentTarget);
    const body = {
      name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""),
      phone: String(f.get("phone") ?? ""), eventType: String(f.get("eventType") ?? "other"),
      eventDate: String(f.get("eventDate") ?? ""), venue: String(f.get("venue") ?? ""),
      message: String(f.get("message") ?? ""), company: String(f.get("company") ?? ""),
      sourcePage: window.location.pathname,
    };
    try {
      const r = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.ok) setState("sent");
      else { setState("error"); setError(data.error ?? "Something went wrong. Please try again."); }
    } catch { setState("error"); setError("Network error. Please try again."); }
  }
  if (state === "sent")
    return h("p", { className: "note", role: "status" }, "Thanks — your inquiry is in. DJ YS will follow up by email.");
  const field = (text: string, control: React.ReactNode) => h("label", null, text, control);
  return h("form", { method: "post", action: "/api/leads", "aria-label": label, onSubmit },
    field("Your name", h("input", { name: "name", type: "text", required: true, autoComplete: "name", maxLength: 120 })),
    field("Email", h("input", { name: "email", type: "email", required: true, autoComplete: "email", maxLength: 200 })),
    field("Phone (optional)", h("input", { name: "phone", type: "tel", autoComplete: "tel", maxLength: 40 })),
    field("Event type", h("select", { name: "eventType", required: true, defaultValue: initialEventType ?? "" },
      h("option", { value: "", disabled: true }, "Choose…"),
      h("option", { value: "wedding" }, "Wedding"),
      h("option", { value: "corporate" }, "Corporate"),
      h("option", { value: "live" }, "Live / arena"),
      h("option", { value: "other" }, "Other"))),
    field("Event date", h("input", { name: "eventDate", type: "date" })),
    field("City / venue", h("input", { name: "venue", type: "text", autoComplete: "off", maxLength: 200 })),
    field("Tell us about it (optional)", h("textarea", { name: "message", rows: 3, maxLength: 2000 })),
    // Honeypot: hidden from people, filled by bots; server drops silently.
    h("label", { hidden: true, "aria-hidden": true }, "Company",
      h("input", { name: "company", type: "text", tabIndex: -1, autoComplete: "off" })),
    h("button", { type: "submit", disabled: state === "sending" },
      state === "sending" ? "Sending…" : (ctaLabel ?? "Check your date")),
    state === "error" ? h("p", { className: "note", role: "alert" }, error) : null);
}
