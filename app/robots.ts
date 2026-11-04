import type { MetadataRoute } from 'next';
import { publicSiteUrl } from '@/lib/public-seo';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = publicSiteUrl();
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/portal', '/api', '/mcp', '/proposal', '/signin-with-chatgpt', '/signout-with-chatgpt', '/callback', '/unauthorized'],
    }],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
