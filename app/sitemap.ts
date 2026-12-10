import type { MetadataRoute } from 'next';
import { canonicalPublicPaths, publicSiteUrl } from '@/lib/public-seo';

import { readPublishedJournal } from '@/lib/journal-published';

export default function sitemap(): MetadataRoute.Sitemap {
  // No manufactured lastModified: a request time is not a content modification.
  return [...canonicalPublicPaths, '/journal', ...readPublishedJournal().map(({ slug }) => `/journal/${slug}`)].map(route => ({ url: `${publicSiteUrl()}${route}` }));
}
