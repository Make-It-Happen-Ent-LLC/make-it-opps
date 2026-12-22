import type { MetadataRoute } from 'next';
import { isPrivatePreview, publicSiteUrl } from '@/lib/public-seo';

export default function robots(): MetadataRoute.Robots {
  if (isPrivatePreview()) return { rules: { userAgent: '*', disallow: '/' } };
  const baseUrl = publicSiteUrl();
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/portal', '/api', '/mcp', '/proposal', '/unauthorized', '/account', '/login', '/sign-in', '/sign-up', '/verify-email', '/sign-out', '/eve'],
    }],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
