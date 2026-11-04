import type { MetadataRoute } from 'next';
import { canonicalPublicPaths, publicSiteUrl } from '@/lib/public-seo';

export default function sitemap(): MetadataRoute.Sitemap {
  // No manufactured lastModified: a request time is not a content modification.
  return canonicalPublicPaths.map(route => ({ url: `${publicSiteUrl()}${route}` }));
}
