import type { MetadataRoute } from 'next';
import { publicSiteUrl } from '@/lib/public-seo';

const publicCrawlers = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'];
const privatePaths = ['/admin', '/portal', '/api', '/mcp', '/proposal', '/signin-with-chatgpt', '/signout-with-chatgpt', '/callback', '/unauthorized', '/thank-you'];

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === 'preview') return {rules:[{userAgent:'*',disallow:'/'}]};
  return {
    // Specific agents do not inherit the wildcard rules. Apply the same restrictions.
    rules: ['*', ...publicCrawlers].map(userAgent => ({userAgent,allow:'/',disallow:privatePaths})),
    sitemap: publicSiteUrl() + '/sitemap.xml',
  };
}
