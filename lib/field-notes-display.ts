import { type EditorialCategory, type EditorialPost } from './djys-editorial.ts';
import { isPrivatePreview } from './public-seo';
import { publishedBlog } from './neon-site-editor';
import { reviewFieldNoteSlugs, withReviewFieldNotes } from './review-field-notes';

export async function fieldNotesForDisplay(published: readonly EditorialPost[], category?: EditorialCategory, limit = 100) {
  const visible = new Set(published.map(post => post.slug));
  const privatePreview = isPrivatePreview();
  const candidates = reviewFieldNoteSlugs(category, privatePreview).filter(slug => !visible.has(slug));
  // Existing owner-published article URLs always win globally, even across categories.
  const duplicates = (await Promise.all(candidates.map(async slug => await publishedBlog(slug) ? slug : undefined)))
    .filter(slug => slug !== undefined);
  return withReviewFieldNotes(published, category, limit, privatePreview, duplicates);
}

