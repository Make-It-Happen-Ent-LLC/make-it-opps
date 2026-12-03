import type { MetadataRoute } from 'next';
import { canonicalPublicPaths, isPrivatePreview, publicSiteUrl } from '@/lib/public-seo';

export default function sitemap(): MetadataRoute.Sitemap {
  if (isPrivatePreview()) return [];
  // No manufactured lastModified: a request time is not a content modification.
  return canonicalPublicPaths.map(route => ({ url: `${publicSiteUrl()}${route}` }));
}
