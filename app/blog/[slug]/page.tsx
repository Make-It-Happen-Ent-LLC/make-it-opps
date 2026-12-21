import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/app/components/SiteHeader';
import { SiteFooter } from '@/app/components/SiteFooter';
import { ArrowMark } from '@/app/components/ArrowMark';
import { publishedBlog } from '@/lib/neon-site-editor';
import { isPrivatePreview } from '@/lib/public-seo';
import { reviewFieldNote } from '@/lib/review-field-notes';
import { editorialArchiveHref, editorialDate, editorialEditions } from '@/lib/djys-editorial';
import styles from '../field-notes.module.css';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };
async function readArticle(slug: string) {
  const published = await publishedBlog(slug);
  if (published) return { kind: 'published' as const, content: published };
  const draft = reviewFieldNote(slug);
  return draft ? { kind: 'draft' as const, content: draft } : null;
}
const publishedBooking = { weddings:'/booking?event=wedding', corporate:'/booking?event=corporate', sports:'/booking?event=sports', live:'/booking?event=nightlife' } as const;
const bookingByEdition = { weddings: '/weddings#booking-dates', corporate: '/corporate-events#booking-dates', sports: '/sports#booking-dates', live: '/live#booking-dates' } as const;
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = await readArticle(slug);
  return article ? {
    title: article.content.title, description: article.content.excerpt, alternates: { canonical: '/blog/' + slug },
    robots: isPrivatePreview() || article.kind === 'draft' ? { index: false, follow: false } : undefined,
  } : { robots: { index: false, follow: false } };
}

export default async function Article({ params }: Props) {
  const article = await readArticle((await params).slug);
  if (!article) notFound();
  const post = article.content;
  const category = post.category;
  const draft = article.kind === 'draft' ? article.content : null;
  const published = article.kind === 'published' ? article.content : null;
  const date = editorialDate(post.publishedAt);
  return <div className="public-site">
    <SiteHeader surface="paper" />
    <main id="main" className={styles.article} data-editorial={category}>
      <Link className={styles.back} href={editorialArchiveHref(category)}>{category ? editorialEditions[category].title : 'All Field Notes'}</Link>
      <article>
        <header className={styles.masthead}>
          <p className={styles.kicker}>DJ YS <span aria-hidden="true">/</span> {category ? editorialEditions[category].label : 'Field Notes'} {draft ? <span className={styles.draft}>Review draft</span> : null}</p>
          <h1>{post.title}</h1>
          <p>{post.excerpt}</p>
          {date && <time dateTime={date.iso}>{date.label}</time>}
        </header>
        {draft ? <div className={styles.prose}>
          <p className={styles.intro}>{draft.intro}</p>
          {draft.sections.map(section => <section key={section.title}><h2>{section.title}</h2><p>{section.text}</p>{section.source && <Link className={styles.claimSource} href={section.source.href}>{section.source.label}</Link>}</section>)}
          <aside className={styles.checklist} aria-label="Checklist"><h2>Before you send the brief</h2><ul>{draft.takeaway.map(item => <li key={item}>{item}</li>)}</ul></aside>
          <aside className={styles.sources} aria-label="Sources"><h2>Sources</h2><ul>{draft.sources.map(source => <li key={source.href}><Link href={source.href}>{source.label}</Link></li>)}</ul></aside>
        </div> : <div className={styles.prose}><p className={styles.ownerText}>{published?.body}</p></div>}
      </article>
      <Link className={styles.booking} href={category ? (draft ? bookingByEdition[category] : publishedBooking[category]) : '/booking'}>Check your date <ArrowMark /></Link>
    </main>
    <SiteFooter />
  </div>;
}

