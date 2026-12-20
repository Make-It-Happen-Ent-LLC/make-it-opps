/**
 * Shared public/private path policy for analytics.
 *
 * Used by the first-party conversion log (app/components/ConversionEvents.tsx) and by the
 * Vercel Web Analytics `beforeSend` filter (app/components/SiteAnalytics.tsx) so both
 * surfaces drop the same private routes: proposal capability links, admin, client portal,
 * account, auth handoff pages and post-submit thank-you pages.
 */
export const privateAnalyticsPrefixes = [
  '/proposal',
  '/admin',
  '/portal',
  '/account',
  '/sign-in',
  '/sign-up',
  '/sign-out',
  '/signout',
  '/login',
  '/eve',
  '/thank-you',
  '/api',
  '/callback',
  '/signin-with-chatgpt',
  '/signout-with-chatgpt',
  '/unauthorized',
] as const;

export type AnalyticsEvent = { type: 'pageview'; url: string } | { type: 'event'; url: string };

/** Reduce a path or URL fragment to a bare route path: no query string, no hash, no trailing slash. */
export function analyticsPathname(pathOrUrl: string): string {
  const withoutQuery = (pathOrUrl.split(/[?#]/, 1)[0] ?? '').trim();
  if (!withoutQuery) return '';
  const withSlash = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  return withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : '/';
}

/** True only for public routes; private prefixes, nested private paths and empty input are excluded. */
export function isPublicAnalyticsPath(pathOrUrl: string): boolean {
  if (typeof pathOrUrl !== 'string' || !pathOrUrl) return false;
  const path = analyticsPathname(pathOrUrl);
  if (!path) return false;
  return !privateAnalyticsPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/**
 * `beforeSend` middleware for Vercel Web Analytics. Returns null (event dropped) for every
 * event captured on a private prefix — including `/proposal/<token>` capability links — and
 * strips query strings and hashes from the URLs that are allowed through.
 */
export function beforeSendAnalyticsEvent(event: AnalyticsEvent): AnalyticsEvent | null {
  if (!event || typeof event.url !== 'string' || !event.url) return null;
  let parsed: URL;
  try {
    parsed = new URL(event.url, 'https://analytics.invalid');
  } catch {
    return null;
  }
  if (!parsed.pathname || !isPublicAnalyticsPath(parsed.pathname)) return null;
  const url = /^https?:\/\//i.test(event.url) ? `${parsed.origin}${parsed.pathname}` : parsed.pathname;
  return { ...event, url };
}
