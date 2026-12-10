/** Only the integrated private Vercel branch rewires public event links. */
export const reviewBranch = "review/djys-integrated";
const destinations = {
  "corporate-events": "/preview/rooms/corporate",
  "weddings": "/preview/rooms/weddings",
  "sports": "/preview/rooms/arena",
  "live": "/preview/rooms/live",
  "music": "/preview/rooms/music",
  "about": "/preview/rooms/about",
  "make-it-happen": "/preview/rooms/company",
} as const;
export function integratedReviewHref(key: string, environment?: string, branch?: string): string | null {
  if (environment !== "preview" || branch !== reviewBranch || !Object.hasOwn(destinations,key)) return null;
  return destinations[key as keyof typeof destinations];
}
