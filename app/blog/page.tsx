import Link from 'next/link';
import { SiteHeader } from '@/app/components/SiteHeader';
import { SiteFooter } from '@/app/components/SiteFooter';
import { publishedBlogs } from '@/lib/neon-site-editor';
import { isPrivatePreview } from '@/lib/public-seo';
import { fieldNotesForDisplay } from '@/lib/field-notes-display';
import { articleHref, editorialArchiveHref, editorialCategories, editorialDate, editorialEditions, isEditorialCategory } from '@/lib/djys-editorial';
import styles from './field-notes.module.css';
import { PublicMotion } from '@/app/components/PublicMotion';
import { ArrowMark } from '@/app/components/ArrowMark';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Field Notes', description: 'Event planning notes from DJ YS.', alternates: { canonical: '/blog' }, robots: isPrivatePreview() ? { index: false, follow: false } : undefined };
type Props = { searchParams: Promise<{ category?: string | string[] }> };
export default async function FieldNotes({ searchParams }: Props) {
  const value = (await searchParams).category;
  const category = isEditorialCategory(value) ? value : undefined;
  const edition = category ? editorialEditions[category] : undefined;
  const posts = await fieldNotesForDisplay(await publishedBlogs(category), category);

  return <div className="public-site" data-public-route="blog">
    <SiteHeader surface="paper" />
    <main id="main" className={styles.archive}>
      <PublicMotion />
      <header className={styles.masthead} data-reveal="">
        <p className={styles.kicker}>DJ YS <span aria-hidden="true">/</span> {edition?.label ?? 'Journal'}</p>
        <h1>{edition?.title ?? 'Field Notes'}</h1>
        <p>{edition?.intro ?? 'Practical notes for the people planning weddings, shows, game nights, and company events.'}</p>
      </header>
      <nav className={styles.nav} aria-label="Article sections">
        <Link href={editorialArchiveHref()} aria-current={!category ? 'page' : undefined}>All notes</Link>
        {editorialCategories.map(cat => <Link key={cat} href={editorialArchiveHref(cat)} aria-current={cat === category ? 'page' : undefined}>{editorialEditions[cat].label}</Link>)}
      </nav>
      {posts.length > 0 ? <ol className={styles.index}>
        {posts.map((post, i) => {
          const date = editorialDate(post.publishedAt);
          return <li key={post.slug}><article>
            <span className={styles.counter} aria-hidden="true">{String(i + 1).padStart(2,'0')}</span>
            <div>
              <p className={styles.kicker}>{post.category ? editorialEditions[post.category].label : 'Field Notes'} {post.draft ? <span className={styles.draft}>Review draft</span> : date ? <time dateTime={date.iso}>{date.label}</time> : null}</p>
              <h2><Link href={articleHref(post.slug)}>{post.title}<ArrowMark /></Link></h2>
              <p>{post.excerpt}</p>
            </div>
          </article></li>;
        })}
      </ol> : <p className={styles.empty}>No posts published in this section yet.</p>}
    </main>
    <SiteFooter />
  </div>;
}

