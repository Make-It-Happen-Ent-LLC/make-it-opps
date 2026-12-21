import Link from 'next/link';
import { articleHref, editorialArchiveHref, editorialDate, editorialEditions, type EditorialCategory, type EditorialPost } from '@/lib/djys-editorial';
import { fieldNotesForDisplay } from '@/lib/field-notes-display';
import styles from './vertical-editorial.module.css';
import { ArrowMark } from './ArrowMark';

export async function VerticalEditorial({ category, posts }: { category: EditorialCategory; posts: readonly EditorialPost[] }) {
  const edition = editorialEditions[category];
  const selected = await fieldNotesForDisplay(posts, category, 3);
  return <section id="journal" className={styles.section} aria-labelledby={`editorial-${category}`} data-editorial={category}>
    <header className={styles.header}>
      <p className={styles.kicker}>DJ YS <span aria-hidden="true">/</span> {edition.label}</p>
      <h2 id={`editorial-${category}`}>{edition.title}</h2>
      <p>{edition.intro}</p>
    </header>
    {selected.length ? <ul className={styles.articles}>
      {selected.map((post, index) => {
        const date = editorialDate(post.publishedAt);
        return <li key={post.slug}>
          <article>
            <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <div>
              {post.draft && <span className={styles.date}>Review draft</span>}
              {date && <time className={styles.date} dateTime={date.iso}>{date.label}</time>}
              <h3><Link href={articleHref(post.slug)}>{post.title}<ArrowMark /></Link></h3>
              <p>{post.excerpt}</p>
            </div>
          </article>
        </li>;
      })}
    </ul> : <p className={styles.empty}>No articles published in this section yet.</p>}
    {selected.length > 0 && <Link href={editorialArchiveHref(category)} className={styles.archive}>All {edition.label} articles <ArrowMark /></Link>}
  </section>;
}


