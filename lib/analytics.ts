// Analytics config: Vercel Web Analytics is wired unconditionally via
// <Analytics/> in app/layout.tsx (project-level enablement lives in Vercel).
// Google Analytics is env-gated: no measurement ID is hardcoded anywhere.
// Set NEXT_PUBLIC_GA_MEASUREMENT_ID (G-…) on the Vercel project to enable
// gtag; unset or malformed values render nothing (never a fake ID).
const GA_ID = /^G-[A-Z0-9]{4,20}$/;

export function gaMeasurementId(
  env: Record<string, string | undefined> = process.env,
): string | null {
  const id = env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return id && GA_ID.test(id) ? id : null;
}
