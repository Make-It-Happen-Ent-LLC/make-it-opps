import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteHeader } from '@/app/components/SiteHeader';
import { SiteFooter } from '@/app/components/SiteFooter';

export const metadata = { title: 'Request received', robots: { index: false, follow: false } };

const nextSteps = [
  ['Jordan reads it', 'Every inquiry is reviewed personally. Expect a reply by email.'],
  ['You talk it through', 'Date, venue, the room and what the music needs to do.'],
  ['The date is confirmed', 'Nothing is held or priced until it is confirmed directly with you.'],
] as const;

export default function ThankYou() {
  return <div className="public-site studio-site">
    <SiteHeader />
    <main id="main" className="thank-you">
      <div className="thank-you-inner">
        <p className="thank-you-label">Inquiry sent</p>
        <h1>Request received.</h1>
        <p className="thank-you-lead">Thanks for sharing your event. Jordan will review the details and follow up.</p>
        <ol className="thank-you-steps">
          {nextSteps.map(([title, body], index) => <li key={title}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{title}</strong><p>{body}</p></div></li>)}
        </ol>
        <div className="thank-you-actions">
          <Link className="thank-you-primary" href="/">Back to DJ YS</Link>
          <Link className="thank-you-secondary" href="/music">Hear the music <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>
    </main>
    <SiteFooter />
  </div>;
}
