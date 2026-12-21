'use client';

import { Analytics } from '@vercel/analytics/react';
import { beforeSendAnalyticsEvent } from '@/lib/analytics-paths';

/**
 * Vercel Web Analytics behind a `beforeSend` privacy filter.
 *
 * Rendered from app/layout.tsx (only on Vercel builds). Every pageview and custom event
 * goes through `beforeSendAnalyticsEvent`, which drops private routes (proposal capability
 * tokens, admin, portal, account, sign-in/out, eve, thank-you) and removes query strings.
 */
export function SiteAnalytics() {
  return <Analytics beforeSend={beforeSendAnalyticsEvent} />;
}
