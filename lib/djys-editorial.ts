export const editorialCategories = ['weddings', 'sports', 'live', 'corporate'] as const;
export type EditorialCategory = typeof editorialCategories[number];

export const editorialEditions = {
  weddings: { label: 'Weddings', title: 'The Wedding Journal', intro: 'Ceremony cues, first dances, and the moments in between.' },
  sports: { label: 'Sports', title: 'Game Night Notes', intro: 'Music, timing, and game presentation from behind the decks.' },
  live: { label: 'Live', title: 'From the Booth', intro: 'Opening sets, late nights, and what happens between records.' },
  corporate: { label: 'Corporate', title: 'Production Notes', intro: 'Sound, show cues, and planning for live events.' },
} as const satisfies Record<EditorialCategory, { label: string; title: string; intro: string }>;

export function isEditorialCategory(value: unknown): value is EditorialCategory {
  return typeof value === 'string' && editorialCategories.some(category => category === value);
}
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function isPublishedArticleSlug(value: unknown): value is string {
  return typeof value === 'string' && value.length >= 3 && value.length <= 64 && validSlug.test(value);
}
export type EditorialPost = { slug: string; title: string; excerpt: string; publishedAt: Date | string | null; category?: EditorialCategory };
export function pickEditorialPosts(posts: readonly EditorialPost[], category?: EditorialCategory, limit = 100) {
  return posts.filter(post => isPublishedArticleSlug(post.slug) && (!category || post.category === category)).slice(0, limit);
}
export function articleHref(slug: string) {
  return isPublishedArticleSlug(slug) ? `/blog/${slug}` : '/blog';
}
export function editorialArchiveHref(category?: EditorialCategory) {
  return category ? `/blog?category=${category}` : '/blog';
}
export function editorialDate(value: Date | string | null) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return { iso: date.toISOString(), label: new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'America/Chicago' }).format(date) };
}

export type EditorialCursor = { publishedAt: string; key: string };
type CursorRow = { publishedAt: string | null; key: string };
export async function collectEditorialPosts<Row extends CursorRow>(
  readPage: (after: EditorialCursor | undefined, batch: number) => Promise<readonly Row[]>,
  readPost: (row: Row) => EditorialPost | undefined,
  category: EditorialCategory | undefined,
  maxPosts: number,
) {
  const wanted = Math.max(0, Math.min(100, Math.trunc(maxPosts) || 0));
  const batch = 100;
  const posts: EditorialPost[] = [];
  let after: EditorialCursor | undefined;
  while (posts.length < wanted) {
    const rows = await readPage(after, batch);
    for (const row of rows) {
      const post = readPost(row);
      if (post && (!category || post.category === category)) posts.push(post);
      if (posts.length >= wanted) return posts;
    }
    const last = rows.at(-1);
    if (!category || rows.length < batch || !last?.publishedAt) break;
    if (after?.publishedAt === last.publishedAt && after.key === last.key) break;
    after = { publishedAt: last.publishedAt, key: last.key };
  }
  return posts;
}

