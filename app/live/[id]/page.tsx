import type { Metadata } from 'next';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { GuestListForm } from '@/app/components/GuestListForm';
import { SiteFooter } from '@/app/components/SiteFooter';
import { SiteHeader } from '@/app/components/SiteHeader';
import { getDb } from '@/db';
import { guestListEntries, shows } from '@/db/schema';
import { getNeonDb } from '@/db/neon';
import { guestListEntries as neonGuests, shows as neonShows } from '@/db/neon-schema';

type Props = { params: Promise<{ id: string }> };

async function getShow(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const [show, entries] = process.env.DATABASE_URL
    ? await (async () => {
      const db = getNeonDb();
      const [record] = await db.select().from(neonShows).where(eq(neonShows.id, id)).limit(1);
      const guests = record ? await db.select().from(neonGuests).where(eq(neonGuests.showId, id)) : [];
      return [record, guests] as const;
    })()
    : await (async () => {
      const db = getDb();
      const [record] = await db.select().from(shows).where(eq(shows.id, id)).limit(1);
      const guests = record ? await db.select().from(guestListEntries).where(eq(guestListEntries.showId, id)) : [];
      return [record, guests] as const;
    })();
  if (!show) return null;
  const startsAt = Date.parse(show.startsAt);
  const guestListOpen = Boolean(show.guestListEnabled && show.status === 'scheduled' && Number.isFinite(startsAt) && startsAt > Date.now());
  return { ...show, guestCount: entries.reduce((total, entry) => total + (entry.status === 'confirmed' || entry.status === 'checked_in' ? entry.partySize : 0), 0), guestListOpen };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const show = await getShow(Number(id));
  return show ? { title: `${show.title} at ${show.venue}`, description: `See DJ YS at ${show.venue}. Event details and guest-list access.` } : {};
}

export default async function ShowPage({ params }: Props) {
  const { id } = await params;
  const show = await getShow(Number(id));
  if (!show) notFound();
  const starts = new Date(show.startsAt);
  const full = Boolean(show.guestListCapacity && show.guestCount >= show.guestListCapacity);
  const validDate = Number.isFinite(starts.getTime());
  const guestListOpen = show.guestListOpen;
  const guestListStatus = !show.guestListEnabled ? 'Not available' : guestListOpen ? `${show.guestCount}${show.guestListCapacity ? ` / ${show.guestListCapacity}` : ''}` : 'Closed';
  const ticketUrl = show.ticketUrl && /^https?:\/\//i.test(show.ticketUrl) ? show.ticketUrl : null;
  return <><a className="skip-link" href="#main">Skip to content</a><SiteHeader /><main id="main" className="show-public-page"><section className="show-hero"><span>DJ YS LIVE</span><h1>{show.title}</h1><div><strong>{show.venue}</strong><p>{validDate ? `${new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(starts)} · ${new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', timeZoneName: 'short', hour: 'numeric', minute: '2-digit' }).format(starts)}` : 'Date to be announced'}</p>{ticketUrl ? <a className="button secondary" href={ticketUrl} target="_blank" rel="noopener noreferrer">Tickets and event details</a> : null}</div></section><section className="show-info"><div><span>STATUS</span><strong>{show.status}</strong></div><div><span>GUEST LIST</span><strong>{guestListStatus}</strong></div><div><span>ENTRY</span><strong>Venue rules apply</strong></div></section>{guestListOpen ? <section className="show-guest-section"><div><span>GUEST LIST</span><h2>Get on the list.</h2><p>Submit one request per email. Party size and entry remain subject to event capacity and venue rules.</p></div><GuestListForm showId={show.id} capacityReached={full} /></section> : null}</main><SiteFooter /></>;
}
