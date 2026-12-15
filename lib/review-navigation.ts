export const destinationRoutes = {
  "corporate-events":"corporate",
  "weddings":"weddings",
  "sports":"arena",
  "live":"live",
  "music":"music",
  "about":"about",
  "make-it-happen":"company",
} as const;
export type DestinationKey = keyof typeof destinationRoutes;
const entries = Object.entries(destinationRoutes);
export function isDestination(key: string): key is DestinationKey {
  return Object.hasOwn(destinationRoutes, key);
}

export function legacyReviewHref(slug: string): string | null {
  if (slug === "corporate/delta") return "/corporate-events#delta";
  if (slug === "assist") return "/rooms/assist";
  if (slug === "") return "/#experiences";
  const canonical = entries.find(([, legacy]) => legacy === slug)?.[0];
  return canonical ? "/" + canonical : null;
}
