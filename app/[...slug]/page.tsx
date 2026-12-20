import Link from "next/link";
import DestinationCorporate from '@/app/components/destinations/corporate/content';
import DestinationWeddings from '@/app/components/destinations/weddings/content';
import DestinationArena from '@/app/components/destinations/arena/content';
import DestinationLive from '@/app/components/destinations/live/content';
import DestinationMusic from '@/app/components/destinations/music/content';
import DestinationAbout from '@/app/components/destinations/about/content';
import DestinationCompany from '@/app/components/destinations/company/content';
import { DemoEntrance } from '@/app/components/DemoEntrance';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { PublicExperiencePage } from '@/app/components/PublicExperiencePage';
import { SiteFooter } from '@/app/components/SiteFooter';
import { SiteHeader } from '@/app/components/SiteHeader';
import { EveLauncher } from '@/app/components/eve/EveLauncher';
import { djYsPages } from '@/lib/djys-pages';
import { CompactPublicInquiry } from '@/app/components/DestinationBooking';
import { isDestination } from '@/lib/review-navigation';
import { bookingEventType } from '@/lib/booking-context';

import { metadataForPage, publicIdentityGraph, serviceGraph, serializeJsonLd } from '@/lib/public-seo';

type Props = { params: Promise<{ slug: string[] }>; searchParams: Promise<{ event?: string | string[] }> };
const keyFrom = (slug: string[]) => slug.join('/');
const destinations = {"corporate-events": DestinationCorporate,"weddings": DestinationWeddings,"sports": DestinationArena,"live": DestinationLive,"music": DestinationMusic,"about": DestinationAbout,"make-it-happen": DestinationCompany};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const key = keyFrom(slug);
  const page = Object.hasOwn(djYsPages, key) ? djYsPages[key] : undefined;
  if (!page) return { title: 'Page not found', robots: { index: false, follow: false } };
  return metadataForPage(key, page);
}

export default async function PublicRoute({ params, searchParams }: Props) {
  const { slug } = await params;
  const key = keyFrom(slug);
  if (isDestination(key)) {
    const DestinationPage = destinations[key];
    return <DestinationPage />;
  }
  const query = await searchParams;
  if (key==='contact') {
    const event = typeof query.event === 'string' && bookingEventType(query.event) ? query.event : null;
    permanentRedirect(event ? '/booking?' + new URLSearchParams({ event }).toString() : '/booking');
  }
  const page = Object.hasOwn(djYsPages, key) ? djYsPages[key] : undefined;
  if (!page) notFound();
  const initialEventType = bookingEventType(query.event);
  if (key === 'booking') return <div className="public-site mih-standard"><a className="skip-link" href="#main">Skip to content</a><SiteHeader bookingAnchor="#availability"/><main id="main" style={{paddingTop:'90px'}}><Link href="/rooms/assist">Need help choosing what to book?</Link><CompactPublicInquiry initialEventType={initialEventType}/></main><SiteFooter/></div>;
  const consistentEvent = key.startsWith('weddings') || key === 'corporate-events' || key === 'sports';
  return <div data-public-route={key} className={consistentEvent ? `public-site noma-site event-world ${key.startsWith('weddings') || key === 'corporate-events' ? 'mih-led-world' : ''}` : 'public-site'}>
    {consistentEvent&&<DemoEntrance brand={key==='sports'?'djys':'mih'}/>}<a className="skip-link" href="#main">Skip to content</a>
    {!page.noindex && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }} />}
    {!page.noindex && serviceGraph(key) && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceGraph(key)) }} />}
    <SiteHeader />
    <PublicExperiencePage routeKey={key} page={page} initialEventType={initialEventType} cinematicPreview={true} />
    <SiteFooter />
    {!['privacy', 'terms', 'accessibility'].includes(key) && <EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} />}
  </div>;
}
