import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicRetellConcierge } from '../components/retell/PublicRetellConcierge';
import { publicRetellConfig } from '@/lib/retell-public';

export const metadata: Metadata = {
  title: 'DJ YS Event Concierge | Minneapolis Weddings & Corporate Events',
  description: 'Start a conversation about your Twin Cities wedding or corporate event with DJ YS.',
  robots: { index: false, follow: false },
};

export default function ConciergePage() {
  const config = publicRetellConfig(process.env);
  return (
    <main className="public-site mih-standard public-retell-page">
      <a className="skip-link" href="#concierge-main">Skip to content</a>
      <header><Link href="/">DJ YS</Link><Link href="/booking">Check availability</Link></header>
      <section id="concierge-main" aria-labelledby="concierge-page-title">
        <p>JORDAN TOWNSEND · DJ YS · TWIN CITIES, MINNESOTA</p>
        <h1 id="concierge-page-title">Let’s talk about your event.</h1>
        <p>For weddings, corporate events, and celebrations, start with the details you have. Your inquiry is reviewed personally.</p>
        <PublicRetellConcierge config={config} />
      </section>
    </main>
  );
}
