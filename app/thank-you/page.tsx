import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteHeader } from '@/app/components/SiteHeader';
import { SiteFooter } from '@/app/components/SiteFooter';

export const metadata = { title: 'Request received', robots: { index: false, follow: false } };

const nextSteps = [
  ['Review', 'Jordan reviews your date, venue, crowd and fit, then replies by email.'],
  ['Proposal', 'If the date and scope fit, you receive a clear proposal covering coverage, timing and pricing.'],
  ['Planning', 'After the booking is accepted, invited clients use a private portal for music, timeline, vendors and documents.'],
  ['Event day', 'Cue sheet confirmed, equipment and backup checked, and Jordan runs the room.'],
] as const;

type Props = { searchParams: Promise<{ ref?: string | string[]; emailed?: string | string[] }> };

export default async function ThankYou({ searchParams }: Props) {
  const query = await searchParams;
  const rawRef = typeof query.ref === 'string' ? query.ref : '';
  const reference = /^\d{1,12}$/.test(rawRef) ? rawRef : null;
  const emailed = query.emailed === '1';
  return <div className="public-site">
    <SiteHeader />
    <main id="main" className="thank-you">
      <div className="thank-you-inner">
        <p className="thank-you-label">Request received</p>
        <h1>Request received.</h1>
        <p className="thank-you-lead">Your inquiry is in the DJ YS review queue. Your requested date is not yet reserved — a date, scope and price are confirmed only after the team reviews the details and responds directly.</p>
        {reference ? <p className="thank-you-reference">Reference: inquiry #{reference}</p> : null}
        {emailed ? <p className="thank-you-receipt">A copy of your request was emailed to you.</p> : null}
        <ol className="thank-you-steps">
          {nextSteps.map(([title, body], index) => <li key={title}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{title}</strong><p>{body}</p></div></li>)}
        </ol>
        <div className="thank-you-actions">
          <Link className="thank-you-primary" href="/">Back home</Link>
          <Link className="thank-you-secondary" href="/booking">Send another request <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>
    </main>
    <SiteFooter />
  </div>;
}
