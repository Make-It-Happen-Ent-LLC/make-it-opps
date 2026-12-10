import { z } from 'zod';

export const journalRelated = {
  weddings: { href: '/weddings', label: 'Explore weddings' },
  sports: { href: '/sports', label: 'Explore sports & arenas' },
  corporate: { href: '/corporate-events', label: 'Explore corporate events' },
  live: { href: '/live', label: 'Explore live & nightlife' },
  music: { href: '/music', label: 'Explore music' },
} as const;

export const journalImage = (value: string) => /^\/(?:media|v0-cms)\/(?:[a-z0-9][a-z0-9_-]*\/)*[a-z0-9][a-z0-9_.-]*\.(?:jpe?g|png|webp|avif)$/i.test(value);
export const journalFrontmatter = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(260),
  category: z.enum(['Weddings', 'Sports & arenas', 'Corporate & live', 'Artists & nightlife', 'Music', 'About']),
  status: z.enum(['draft', 'published']).default('draft'),
  order: z.number().int().min(1).max(999).default(100),
  date: z.iso.date().optional(),
  image: z.string().refine(journalImage, 'Use a local public image under /media/ or /v0-cms/.'),
  alt: z.string().trim().min(1).max(180),
  imagePosition: z.string().regex(/^center (?:100|[0-9]{1,2})%$/).default('center 50%'),
  related: z.enum(['weddings', 'sports', 'corporate', 'live', 'music']),
});
