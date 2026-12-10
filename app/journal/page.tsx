import type { Metadata } from 'next';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { StudioJournal } from '../components/StudioJournal';
import { metadataForPage } from '@/lib/public-seo';

export const metadata: Metadata = metadataForPage('journal', {
  title: 'Room notes',
  description: 'Planning notes on music, timing, and what happens before the room moves.',
});

export default function JournalPage() {
  return <div className="public-site studio-site"><a className="skip-link" href="#main">Skip to content</a><SiteHeader surface="paper" /><main id="main"><StudioJournal standalone /></main><SiteFooter /></div>;
}
