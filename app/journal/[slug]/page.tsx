import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JournalArticle } from '../../components/StudioJournal';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteHeader } from '../../components/SiteHeader';
import { findPublishedJournal, readPublishedJournal } from '@/lib/journal-published';
import { metadataForPage } from '@/lib/public-seo';

type JournalRoute = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return readPublishedJournal().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: JournalRoute): Promise<Metadata> {
  const entry = findPublishedJournal((await params).slug);
  if (!entry) notFound();
  return metadataForPage(`journal/${entry.slug}`, { title: entry.title, description: entry.description });
}

export default async function JournalArticlePage({ params }: JournalRoute) {
  const entry = findPublishedJournal((await params).slug);
  if (!entry) notFound();
  return <div className="public-site studio-site"><a className="skip-link" href="#main">Skip to content</a><SiteHeader surface="paper" /><main id="main"><JournalArticle entry={entry} /></main><SiteFooter /></div>;
}
