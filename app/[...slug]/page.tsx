import ReviewCorporate from '@/app/components/destinations/corporate/content';
import ReviewWeddings from '@/app/components/destinations/weddings/content';
import ReviewArena from '@/app/components/destinations/arena/content';
import ReviewLive from '@/app/components/destinations/live/content';
import ReviewMusic from '@/app/components/destinations/music/content';
import ReviewAbout from '@/app/components/destinations/about/content';
import ReviewCompany from '@/app/components/destinations/company/content';
import { DemoEntrance } from '@/app/components/DemoEntrance';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { PublicExperiencePage } from '@/app/components/PublicExperiencePage';
import { SiteFooter } from '@/app/components/SiteFooter';
import { SiteHeader } from '@/app/components/SiteHeader';
import { EveLauncher } from '@/app/components/eve/EveLauncher';
import { djYsPages } from '@/lib/djys-pages';
import { CompactPublicInquiry } from '@/app/components/DestinationBooking';
import { bookingEventType } from '@/lib/booking-context';
import { ShaderField } from '@/app/components/ShaderField';

import { metadataForPage, publicIdentityGraph, serviceGraph, serializeJsonLd } from '@/lib/public-seo';

type Props = { params: Promise<{ slug: string[] }>; searchParams: Promise<{ event?: string | string[] }> };
const keyFrom = (slug: string[]) => slug.join('/');
const reviewPages = {"corporate-events": ReviewCorporate,"weddings": ReviewWeddings,"sports": ReviewArena,"live": ReviewLive,"music": ReviewMusic,"about": ReviewAbout,"make-it-happen": ReviewCompany};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const key = keyFrom(slug);
  const page = djYsPages[key];
  if (!page) return { title: 'Page not found', robots: { index: false, follow: false } };
  return metadataForPage(key, page);
}

export default async function PublicRoute({ params, searchParams }: Props) {
  const { slug } = await params;
  const key = keyFrom(slug);
  if (Object.hasOwn(reviewPages, key)) {
    const ReviewPage = reviewPages[key as keyof typeof reviewPages];
    const ownsLauncher = key === 'about' || key === 'make-it-happen';
    return <><ReviewPage />{!ownsLauncher && <EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === "true"} />}</>;
  }
  const query = await searchParams;
  if (key==='contact') {
    const event = typeof query.event === 'string' && bookingEventType(query.event) ? query.event : null;
    permanentRedirect(event ? '/booking?' + new URLSearchParams({ event }).toString() : '/booking');
  }
  const page = djYsPages[key];
  if (!page) notFound();
  const initialEventType = bookingEventType(query.event);
  if (key === 'booking') return <div className="public-site mih-standard"><a className="skip-link" href="#main">Skip to content</a><SiteHeader bookingAnchor="#availability"/><main id="main" style={{paddingTop:'90px'}}><section style={{position:'relative',isolation:'isolate',minHeight:'42svh',display:'grid',alignItems:'end',padding:'7rem clamp(1.2rem,5vw,5rem) 2.4rem',overflow:'hidden',background:'#12100e',color:'#f3eadc'}}>{/* eslint-disable-next-line @next/next/no-img-element */}
<img src="/media/upgrade/booth-scene.webp" alt="" width={2200} height={1237} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:'62% 40%',zIndex:0}}/><ShaderField tone="violet"/><div style={{position:'relative',zIndex:2}}><p style={{margin:0,color:'#e8be6a',letterSpacing:'.14em',textTransform:'uppercase',fontSize:'.72rem'}}>DJ YS / Booking</p><h1 style={{margin:'.2em 0 0',fontFamily:'"MIH Anton", Impact, sans-serif',fontSize:'clamp(3.2rem,7vw,6.4rem)',lineHeight:.86,fontWeight:400,textTransform:'uppercase'}}>Tell me<br/>the night.</h1></div></section><CompactPublicInquiry initialEventType={initialEventType}/></main><SiteFooter/><EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} /></div>;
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
