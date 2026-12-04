import { DemoEntrance } from '@/app/components/DemoEntrance';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { PublicExperiencePage } from '@/app/components/PublicExperiencePage';
import { DjysAboutPage, DjysCompanyPage } from '@/app/components/DjysIdentityPages';
import { SiteFooter } from '@/app/components/SiteFooter';
import { SiteHeader } from '@/app/components/SiteHeader';
import { EveHeroConcierge } from '@/app/components/eve/EveHeroConcierge';
import { headers } from 'next/headers';
import { customerEveEnabled } from '@/lib/customer-eve-preview';
import { djYsPages } from '@/lib/djys-pages';
import { bookingEventType } from '@/lib/booking-context';

import { metadataForPage, publicIdentityGraph, serviceGraph, serializeJsonLd } from '@/lib/public-seo';

type Props = { params: Promise<{ slug: string[] }>; searchParams: Promise<{ event?: string | string[] }> };
const keyFrom = (slug: string[]) => slug.join('/');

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
  const query = await searchParams;
  if (key==='contact') {
    const event = typeof query.event === 'string' && bookingEventType(query.event) ? query.event : null;
    permanentRedirect(event ? '/booking?' + new URLSearchParams({ event }).toString() : '/booking');
  }
  const page = djYsPages[key];
  if (!page) notFound();
  const initialEventType = bookingEventType(query.event);
  const consistentEvent = key.startsWith('weddings') || key === 'corporate-events' || key === 'sports';
  return <div data-public-route={key} className={consistentEvent ? `public-site noma-site event-world ${key.startsWith('weddings') || key === 'corporate-events' ? 'mih-led-world' : ''}` : 'public-site'}>
    {consistentEvent&&<DemoEntrance brand={key==='sports'?'djys':'mih'}/>}<a className="skip-link" href="#main">Skip to content</a>
    {!page.noindex && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }} />}
    {!page.noindex && serviceGraph(key) && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceGraph(key)) }} />}
    <SiteHeader />
    {key === 'about' ? <DjysAboutPage /> : key === 'make-it-happen' ? <DjysCompanyPage /> : <PublicExperiencePage routeKey={key} page={page} initialEventType={initialEventType} />}
    {customerEveEnabled(process.env, await headers()) && ['weddings', 'corporate-events', 'sports', 'live', 'live-music', 'make-it-happen'].includes(key) && <aside className="px-eve-brief" aria-label="Questions about this experience"><EveHeroConcierge /></aside>}
    <SiteFooter />
  </div>;
}
