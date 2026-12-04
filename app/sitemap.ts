import type { MetadataRoute } from 'next';
import { canonicalPublicPaths, isPrivatePreview, publicSiteUrl } from '@/lib/public-seo';

import { highlightSitemapEntries } from '@/lib/performance-highlights';
import { publishedBlogs } from '@/lib/neon-site-editor';

// Published posts must enter and leave the sitemap without a redeploy.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isPrivatePreview()) return [];
  // No manufactured lastModified: a request time is not a content modification.
  const posts=await publishedBlogs();
  const extra=posts.length?["/blog",...posts.map(post=>"/blog/"+post.slug)]:[];
  return [...[...canonicalPublicPaths,...extra].map(route=>({url:publicSiteUrl()+route})),...highlightSitemapEntries()];
}
