/** The integrated site uses the real public slugs on one protected Vercel branch. */
export const reviewBranch = "review/djys-integrated";
export const reviewRoutes = {
  "corporate-events":"corporate",
  "weddings":"weddings",
  "sports":"arena",
  "live":"live",
  "music":"music",
  "about":"about",
  "make-it-happen":"company",
} as const;
export type ReviewKey = keyof typeof reviewRoutes;
const entries = Object.entries(reviewRoutes);
export function isIntegratedReview(environment?: string, branch?: string): boolean {
  return environment === "preview" && branch === reviewBranch;
}
export function isCanonicalReviewPage(key: string, environment?: string, branch?: string): key is ReviewKey {
  return isIntegratedReview(environment,branch) && Object.hasOwn(reviewRoutes,key);
}
export function legacyReviewHref(slug: string, environment?: string, branch?: string): string | null {
  if (!isIntegratedReview(environment,branch)) return null;
  if (slug === "corporate/delta") return "/corporate-events#delta";
  if (slug === "") return "/#experiences";
  const canonical = entries.find(([,legacy])=>legacy===slug)?.[0];
  return canonical ? "/"+canonical : null;
}
