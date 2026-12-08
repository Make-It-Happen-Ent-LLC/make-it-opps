import type { MetadataRoute } from 'next';
import { canonicalPublicPaths, publicSiteUrl } from '@/lib/public-seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = publicSiteUrl();
  // Listing crawlable canonical URLs is not a freshness signal; no fabricated lastmod.
  return canonicalPublicPaths.map(path => ({url:origin+path}));
}
