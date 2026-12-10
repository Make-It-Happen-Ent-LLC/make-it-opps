import ReviewCorporate from '@/app/preview/rooms/corporate/content';
import ReviewWeddings from '@/app/preview/rooms/weddings/content';
import ReviewArena from '@/app/preview/rooms/arena/content';
import ReviewLive from '@/app/preview/rooms/live/content';
import ReviewMusic from '@/app/preview/rooms/music/content';
import ReviewAbout from '@/app/preview/rooms/about/content';
import ReviewCompany from '@/app/preview/rooms/company/content';
import { DemoEntrance } from '@/app/components/DemoEntrance';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { PublicExperiencePage } from '@/app/components/PublicExperiencePage';
import { SiteFooter } from '@/app/components/SiteFooter';
import { SiteHeader } from '@/app/components/SiteHeader';
import { EveLauncher } from '@/app/components/eve/EveLauncher';
import { djYsPages } from '@/lib/djys-pages';
import { CompactPublicInquiry } from '@/app/components/DestinationBooking';
import { isCanonicalReviewPage, isIntegratedReview } from '@/lib/review-navigation';
import { bookingEventType } from '@/lib/booking-context';

import { metadataForPage, publicIdentityGraph, serviceGraph, serializeJsonLd } from '@/lib/public-seo';

type Props = { params: Promise<{ slug: string[] }>; searchParams: Promise<{ event?: string | string[] }> };
const keyFrom = (slug: string[]) => slug.join('/');
const reviewPages = {"corporate-events": ReviewCorporate,"weddings": ReviewWeddings,"sports": ReviewArena,"live": ReviewLive,"music": ReviewMusic,"about": ReviewAbout,"make-it-happen": ReviewCompany};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const key = keyFrom(slug);
  const page = djYsPages[key];
  if (!page) return { title: 'Page not found', robots: { index: false, follow: false } };
  const metadata = metadataForPage(key, page);
  return isCanonicalReviewPage(key, process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF) ? { ...metadata, robots: { index: false, follow: false } } : metadata;
}

export default async function PublicRoute({ params, searchParams }: Props) {
  const { slug } = await params;
  const key = keyFrom(slug);
  if (isCanonicalReviewPage(key, process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF)) {
    const ReviewPage = reviewPages[key];
    return <ReviewPage />;
  }
  const query = await searchParams;
  if (key==='contact') {
    const event = typeof query.event === 'string' && bookingEventType(query.event) ? query.event : null;
    permanentRedirect(event ? '/booking?' + new URLSearchParams({ event }).toString() : '/booking');
  }
  const page = djYsPages[key];
  if (!page) notFound();
  const initialEventType = bookingEventType(query.event);
  const integrated = isIntegratedReview(process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF);
  if (integrated && key === 'booking') return <div className="public-site mih-standard"><a className="skip-link" href="#main">Skip to content</a><SiteHeader bookingAnchor="#availability"/><main id="main" style={{paddingTop:'90px'}}><CompactPublicInquiry initialEventType={initialEventType}/></main><SiteFooter/></div>;
  const consistentEvent = key.startsWith('weddings') || key === 'corporate-events' || key === 'sports';
  return <div data-public-route={key} className={consistentEvent ? `public-site noma-site event-world ${key.startsWith('weddings') || key === 'corporate-events' ? 'mih-led-world' : ''}` : 'public-site'}>
    {consistentEvent&&<DemoEntrance brand={key==='sports'?'djys':'mih'}/>}<a className="skip-link" href="#main">Skip to content</a>
    {!page.noindex && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }} />}
    {!page.noindex && serviceGraph(key) && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceGraph(key)) }} />}
    <SiteHeader />
    <PublicExperiencePage routeKey={key} page={page} initialEventType={initialEventType} cinematicPreview={integrated} />
    <SiteFooter />
    {!['privacy', 'terms', 'accessibility'].includes(key) && <EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} />}
  </div>;
}
