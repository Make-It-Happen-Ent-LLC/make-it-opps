export const reviewRoutes = { "corporate-events": "corporate", weddings: "weddings", sports: "arena", live: "live", music: "music", about: "about", "make-it-happen": "company" } as const;
export function legacyReviewHref(slug: string): string | null {
  if (slug === "corporate/delta") return "/corporate-events#delta";
  if (slug === "") return "/#experiences";
  if (slug === "assist") return "/rooms/assist";
  const canonical = Object.entries(reviewRoutes).find(([, legacy]) => legacy === slug)?.[0];
  return canonical ? "/" + canonical : null;
}
