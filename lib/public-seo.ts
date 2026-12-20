import type { Metadata } from 'next';

export const isPrivatePreview = () => process.env.DJYS_PRIVATE_PREVIEW === 'true' || process.env.VERCEL_ENV === 'preview';

export const publicSiteUrl = () => (process.env.PUBLIC_SITE_URL || 'https://dj-ys-official.mplsjohnnycage.chatgpt.site').replace(/\/$/, '');
// /booking uses exactly the same ContactExperience as /contact; preserve both URLs.
export const canonicalPath = (key: string) => key === 'contact' ? '/booking' : key === 'media' ? '/music' : key ? `/${key}` : '/';
export const canonicalPublicPaths = ['/', '/weddings', '/weddings/planning-process', '/weddings/planners-and-venues', '/corporate-events', '/live', '/music', '/about', '/make-it-happen', '/press', '/private-events', '/booking', '/sports', '/live-music', '/privacy', '/terms', '/accessibility'];

const pageSeo: Record<string, { title: string; description: string }> = {
  '': { title: 'DJ YS + Make It Happen Entertainment | Twin Cities DJs', description: 'DJ YS for sports, artists and nightlife. Make It Happen Entertainment for weddings and corporate events in Minneapolis, St. Paul and the Twin Cities.' },
  weddings: { title: 'Minneapolis Wedding DJ | Make It Happen Entertainment', description: 'Plan your Twin Cities wedding music and emcee flow with Make It Happen Entertainment and DJ YS. Personal music, clear planning and venue coordination.' },
  'corporate-events': { title: 'Minneapolis Corporate Event DJ | Make It Happen Entertainment', description: 'Make It Happen Entertainment and DJ YS bring DJ and emcee services to Twin Cities company celebrations, galas and brand events. Start an event brief.' },
  'weddings/planning-process': { title: 'Wedding DJ Planning | Make It Happen Entertainment', description: 'Explore the Make It Happen Entertainment wedding planning process with DJ YS: fit review, proposal, private planning and final venue and music coordination.' },
  'weddings/planners-and-venues': { title: 'Wedding Planners + Venues | Make It Happen Entertainment', description: 'Coordinate Twin Cities wedding music with Make It Happen Entertainment and DJ YS. Review cues, load-in, sound limits and event-day responsibilities.' },
  sports: { title: 'Sports + Arena DJ in Minnesota | DJ YS', description: 'Explore DJ YS’s documented Minnesota Wild game-night work, arena music timing and live production approach. Discuss a sports event.' },
  live: { title: 'Live DJ + Nightlife Booking | DJ YS', description: 'Watch DJ YS performance footage and discuss live DJ bookings, nightlife, venues and artist support in the Twin Cities and beyond.' },
  'live-music': { title: 'Artists, Live + Nightlife | DJ YS', description: 'DJ YS for artist support, live stages and nightlife. Explore performance media and share your date, venue and production brief.' },
  music: { title: 'DJ YS House Mix + Live Music | Listen', description: 'Listen to a full-length DJ YS house mix and explore live performance footage. Hear the selection, then discuss your event.' },
  media: { title: 'DJ YS Photos + Films | Selected Work', description: 'Explore selected DJ YS performance photography, films and event moments from arenas, stages, celebrations and corporate events.' },
  about: { title: 'About Jordan Townsend | DJ YS', description: 'Meet Jordan Townsend, the Twin Cities DJ known as DJ YS. Music, emcee presence and personal planning across arenas, live stages and celebrations.' },
  'make-it-happen': { title: 'Make It Happen Entertainment | Twin Cities DJ & Emcee', description: 'Meet the Twin Cities company behind DJ YS’s wedding and corporate event services. Plan music, sound, emcee cues and venue handoffs with one point of contact.' },
  press: { title: 'DJ YS Press + Booking | Biography and Media Requests', description: 'Find the DJ YS biography, published sources and a contact path for press images, interviews, technical information and bookings.' },
  'private-events': { title: 'Private Event DJ — Birthdays, Proms & School Dances | DJ YS', description: 'Private event DJ and emcee in the Twin Cities for birthdays, family parties, school dances, proms and game shows.' },
  contact: { title: 'Event Inquiries | DJ YS + Make It Happen Entertainment', description: 'Inquire about Twin Cities weddings, corporate events, sports and live DJ bookings. Share your date and event details for a personal fit and availability review.' },
};

export function metadataForPage(key: string, page: { title: string; description: string; noindex?: boolean }): Metadata {
  const seo = pageSeo[key === 'booking' ? 'contact' : key];
  const title = seo?.title ?? `${page.title} | DJ YS`;
  const description = seo?.description ?? page.description;
  const canonical = canonicalPath(key);
  const imageKey=key.startsWith('weddings')?'weddings':key==='contact'?'booking':['corporate-events','sports','live','music','about','press','booking'].includes(key)?key:'home';
  const image=`/og-${imageKey}.jpg`;
  return {
    title: { absolute: title }, description, alternates: { canonical },
    robots: page.noindex ? { index: false, follow: false } : undefined,
    openGraph: { type: 'website', siteName: 'DJ YS + Make It Happen Entertainment', title, description, url: canonical, images: [{ url: image, width: 1200, height: 630, alt: 'DJ YS performing for a live outdoor crowd' }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export const serializeJsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

// Published profiles linked from SiteHeader/SiteFooter. Used for schema sameAs only.
export const publicSocialProfiles = [
  'https://www.instagram.com/dj_ys/',
  'https://www.tiktok.com/@dj_ys',
  'https://www.youtube.com/djyoungstar651',
  'https://www.facebook.com/YoungStar651',
] as const;

// Service area only: the site publishes no street address or phone number.
export const publicServiceArea = [
  { '@type': 'City', name: 'Minneapolis' },
  { '@type': 'City', name: 'Saint Paul' },
  { '@type': 'AdministrativeArea', name: 'Twin Cities metropolitan area, Minnesota' },
  { '@type': 'State', name: 'Minnesota' },
] as const;

export function publicIdentityGraph() {
  const base = publicSiteUrl();
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Person', '@id': `${base}/#dj-ys`, name: 'Jordan Townsend', alternateName: 'DJ YS', url: `${base}/about`, jobTitle: 'Professional DJ and emcee', description: 'Twin Cities DJ and emcee performing as DJ YS across arenas, live stages, nightlife, weddings and corporate events.', image: `${base}/og-about.jpg`, worksFor: { '@id': `${base}/#make-it-happen` }, homeLocation: { '@type': 'Place', name: 'Twin Cities, Minnesota' }, areaServed: publicServiceArea, sameAs: publicSocialProfiles, knowsAbout: ['DJ performance', 'Emcee and microphone hosting', 'Event music programming', 'Arena and stadium game-night entertainment'] },
    { '@type': ['EntertainmentBusiness', 'LocalBusiness'], '@id': `${base}/#make-it-happen`, name: 'Make It Happen Entertainment', alternateName: 'MIH', url: `${base}/make-it-happen`, description: 'Wedding and corporate event DJ and emcee services in the Twin Cities, Minnesota.', image: `${base}/og-home.jpg`, logo: `${base}/icon-512.png`, employee: { '@id': `${base}/#dj-ys` }, areaServed: publicServiceArea, sameAs: publicSocialProfiles, contactPoint: [{ '@type': 'ContactPoint', '@id': `${base}/#booking-contact`, contactType: 'Booking and event inquiries', url: `${base}/booking`, areaServed: 'US-MN', availableLanguage: 'English' }] },
    { '@type': 'WebSite', '@id': `${base}/#website`, url: `${base}/`, name: 'DJ YS + Make It Happen Entertainment', inLanguage: 'en-US', publisher: { '@id': `${base}/#make-it-happen` } },
  ] };
}

export function serviceGraph(key: string) {
  const services: Record<string, { name: string; serviceType: string; provider: string }> = {
    weddings: { name: 'Make It Happen Entertainment Wedding DJ', serviceType: 'Wedding DJ and emcee services', provider: 'make-it-happen' },
    'corporate-events': { name: 'Make It Happen Entertainment Corporate Event DJ', serviceType: 'Corporate event DJ and emcee services', provider: 'make-it-happen' },
    sports: { name: 'DJ YS Sports + Arena', serviceType: 'Sports and arena DJ services', provider: 'dj-ys' },
    live: { name: 'DJ YS Live + Nightlife', serviceType: 'Live performance and nightlife DJ services', provider: 'dj-ys' },
    'private-events': { name: 'Make It Happen Entertainment Private Event DJ', serviceType: 'Private event DJ and emcee services', provider: 'make-it-happen' },
  };
  const service = services[key];
  if (!service) return null;
  const base = publicSiteUrl();
  return { '@context': 'https://schema.org', '@type': 'Service', '@id': `${base}/${key}#service`, name: service.name, serviceType: service.serviceType, url: `${base}/${key}`, provider: { '@id': `${base}/#${service.provider}` }, areaServed: publicServiceArea };
}
