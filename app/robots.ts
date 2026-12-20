import type { MetadataRoute } from 'next';
import { isPrivatePreview, publicSiteUrl } from '@/lib/public-seo';

export default function robots(): MetadataRoute.Robots {
  if (isPrivatePreview()) return { rules: { userAgent: '*', disallow: '/' } };
  const baseUrl = publicSiteUrl();
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/portal', '/api', '/proposal', '/sign-in', '/sign-up', '/sign-out', '/unauthorized'],
    }],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
