import type { Metadata } from 'next';

const defaultOrigin = 'https://dj-ys-sites-migration.vercel.app';
export function publicSiteUrl() {
  const configured = process.env.PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : defaultOrigin);
  try {
    const url = new URL(configured);
    return url.protocol === 'https:' && !url.username && !url.password ? url.origin : defaultOrigin;
  } catch {
    return defaultOrigin;
  }
}

export function canonicalPath(input: string) {
  const key = input.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, '');
  if (key === 'contact') return '/booking';
  if (key === 'media') return '/music';
  if (key === 'live-music') return '/live';
  return key && /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(key) ? '/' + key : '/';
}

export const canonicalPublicPaths = [
  '/', '/weddings', '/weddings/planning-process', '/weddings/planners-and-venues',
  '/corporate-events', '/live', '/music', '/about', '/press', '/booking',
  '/sports', '/privacy', '/terms', '/accessibility',
] as const;

export const socialProfiles = [
  ['Instagram', 'https://www.instagram.com/dj_ys/'],
  ['YouTube', 'https://www.youtube.com/djyoungstar651'],
  ['TikTok', 'https://www.tiktok.com/@dj_ys'],
  ['Facebook', 'https://www.facebook.com/YoungStar651'],
] as const;

type EditorialMeta = { title:string; description:string; image:string; alt:string };
const pageSeo: Record<string, EditorialMeta> = {
  '/': {title:'DJ YS | Twin Cities DJ, Emcee & Live Entertainment',description:'Meet DJ YS, official DJ of the Minnesota Wild. Explore live, sports, wedding and corporate work from Jordan Townsend and Make It Happen Entertainment.',image:'home',alt:'DJ YS editorial home card'},
  '/weddings': {title:'Minneapolis Wedding DJ | Make It Happen Entertainment',description:'Plan the music, first dance and emcee cues for your Twin Cities wedding with Jordan Townsend, DJ YS, and Make It Happen Entertainment.',image:'weddings',alt:'DJ YS wedding reception editorial card'},
  '/corporate-events': {title:'Minneapolis Corporate Event DJ | Make It Happen Ent.',description:'Book Jordan Townsend for Twin Cities brand activations, company celebrations or galas. Plan the music, emcee coverage and production cues together.',image:'corporate-events',alt:'DJ YS corporate event editorial card'},
  '/weddings/planning-process': {title:'Wedding DJ Planning Process | Make It Happen & DJ YS',description:'See how DJ YS plans a Twin Cities reception, from date and scope review to music selections, vendor coordination, entrances and the last song.',image:'weddings',alt:'DJ YS wedding planning editorial card'},
  '/weddings/planners-and-venues': {title:'Minneapolis Wedding Planners & Venues | DJ YS + MIH',description:'Coordinate wedding DJ and emcee coverage with Make It Happen and DJ YS. Review vendor handoffs, schedules, sound limits and event-day responsibilities.',image:'weddings',alt:'DJ YS wedding venue coordination editorial card'},
  '/sports': {title:'Sports + Arena DJ in Minnesota | DJ YS, Wild Game Night',description:'Meet Jordan Townsend, official DJ of the Minnesota Wild. Explore his game-night work, live production approach and booking for sports and arena events.',image:'sports',alt:'DJ YS sports and arena editorial card'},
  '/live': {title:'Live DJ + Nightlife Booking | DJ YS, Artists & Stages',description:'Explore Twin Cities club and stage performances by DJ YS. Discuss bookings for nightlife, festivals and artist support with Jordan Townsend.',image:'live',alt:'DJ YS artists and live performance editorial card'},
  '/music': {title:'DJ YS House Mix + Live Music Archive | Listen to DJ YS',description:'Hear a full-length house mix by DJ YS and explore performance footage, from arenas and live stages to weddings and corporate events in the Twin Cities.',image:'music',alt:'DJ YS music archive editorial card'},
  '/about': {title:'About Jordan Townsend | DJ YS, Twin Cities DJ & Emcee',description:'Meet Jordan Townsend, also known as DJ YS and formerly DJ YoungStar. Explore his work as a Twin Cities DJ and emcee in arenas, weddings and live events.',image:'about',alt:'Jordan Townsend DJ YS artist biography editorial card'},
  '/press': {title:'DJ YS Press + Booking | Biography and Media Requests',description:'Find the DJ YS biography, published career sources and the right contact for press images, interviews, technical information and event bookings.',image:'press',alt:'DJ YS press editorial card'},
  '/booking': {title:'Book DJ YS | Make It Happen Entertainment, Minneapolis',description:'Share your date, venue and plans for a Twin Cities wedding, corporate event, arena or live performance. Jordan personally reviews your inquiry.',image:'booking',alt:'DJ YS booking editorial card'},
  '/privacy': {title:'DJ YS Privacy Notice | Make It Happen Entertainment',description:'Learn how Make It Happen Entertainment handles information submitted through DJ YS booking inquiries, website use and private planning tools.',image:'home',alt:'DJ YS editorial home card'},
  '/terms': {title:'DJ YS Website Terms | Make It Happen Entertainment',description:'Read the DJ YS website terms for use of public content, booking inquiries and planning tools. Event bookings are governed by the agreed terms.',image:'home',alt:'DJ YS editorial home card'},
  '/accessibility': {title:'DJ YS Accessibility | Make It Happen Entertainment',description:'Read the DJ YS accessibility statement and find ways to request help with the website, booking inquiries and event information in other formats.',image:'home',alt:'DJ YS editorial home card'},
};

export function metadataForPage(key: string, page: { title: string; description: string; noindex?: boolean }): Metadata {
  const canonical = canonicalPath(key);
  const seo = Object.hasOwn(pageSeo, canonical) ? pageSeo[canonical] : undefined;
  const title = seo?.title ?? (page.title ? page.title + ' | DJ YS' : 'DJ YS');
  const description = seo?.description ?? page.description;
  const image = '/og-' + (seo?.image ?? 'home') + '.jpg';
  const images = [{url:image,width:1200,height:630,alt:seo?.alt ?? 'DJ YS editorial home card'}];
  const noindex = page.noindex || process.env.VERCEL_ENV === 'preview';
  return {
    title: { absolute:title }, description, alternates: { canonical },
    robots: noindex ? {index:false,follow:false} : undefined,
    openGraph:{type:'website',siteName:'DJ YS + Make It Happen Entertainment',title,description,url:canonical,images},
    twitter:{card:'summary_large_image',title,description,images},
  };
}

export const serializeJsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');
const context = 'https://schema.org';
const area = ['Twin Cities', 'Minneapolis', 'Saint Paul', 'Minnesota', 'United States'];

function identityGraph(base: string) {
  const org={'@id':base+'/#org'}, person={'@id':base+'/#person'};
  return [
    {'@type':'WebSite','@id':base+'/#website',name:'DJ YS',url:base+'/',publisher:org,inLanguage:'en-US'},
    {'@type':'Organization','@id':org['@id'],name:'Make It Happen Entertainment LLC',url:base+'/'},
    {'@type':'Person','@id':person['@id'],name:'Jordan Townsend',alternateName:['DJ YS','DJ YoungStar'],url:base+'/about',jobTitle:'Official DJ of the Minnesota Wild, Wedding & Corporate DJ/Emcee',worksFor:org,sameAs:socialProfiles.map(([,url])=>url)},
    {'@type':'EntertainmentBusiness','@id':base+'/#business',name:'Make It Happen Entertainment',legalName:'Make It Happen Entertainment LLC',parentOrganization:org,areaServed:area,url:base+'/',description:'Wedding and corporate event DJ and emcee services in the Twin Cities, Minnesota.'},
  ];
}

export function publicIdentityGraph() {
  return {'@context':context,'@graph':identityGraph(publicSiteUrl())};
}

const services = {
  '/weddings':['Make It Happen Entertainment Wedding DJ','Wedding DJ and emcee services'],
  '/corporate-events':['Make It Happen Entertainment Corporate Event DJ','Corporate event DJ and emcee services'],
  '/sports':['DJ YS Sports + Arena','Sports and arena DJ services'],
  '/live':['DJ YS Artists & Live','Live performance and nightlife DJ services'],
} as const;

function serviceNode(path: string, base: string) {
  if (!Object.hasOwn(services, path)) return null;
  const [name, serviceType] = services[path as keyof typeof services];
  return {'@type':'Service','@id':base+path+'#service',name,serviceType,url:base+path,provider:[{'@id':base+'/#person'},{'@id':base+'/#org'}],areaServed:area};
}

export function serviceGraph(key: string) {
  const service = serviceNode(canonicalPath(key), publicSiteUrl());
  return service ? {'@context':context,...service} : null;
}

function musicNodes(base:string) {
  const page=base+'/music';
  const id='BppoPMhrifA'; // OfficialVideoSelections, the full house session shown on /music.
  return [
    {'@type':'MusicPlaylist','@id':page+'#archive',name:'DJ YS music archive',description:'A house session and selected performance materials by DJ YS.',url:page,creator:{'@id':base+'/#person'},subjectOf:{'@id':page+'#house-session'}},
    {'@type':'VideoObject','@id':page+'#house-session',name:'I just wanna SHUFFLE (House Mix)',description:'A full-length house session presented by DJ YS.',thumbnailUrl:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',uploadDate:'2020-12-14',duration:'PT31M40S',embedUrl:'https://www.youtube-nocookie.com/embed/'+id,url:'https://www.youtube.com/watch?v='+id,creator:{'@id':base+'/#person'}},
  ];
}

export function publicPageGraph(key: string, title: string) {
  const base = publicSiteUrl();
  const path = canonicalPath(key);
  const nodes: object[] = identityGraph(base);
  const service = serviceNode(path, base);
  if (service) nodes.push(service);
  if (path === '/music') nodes.push(...musicNodes(base));
  if (path !== '/') nodes.push({
    '@type':'BreadcrumbList','@id':base+path+'#breadcrumb',
    itemListElement:[
      {'@type':'ListItem',position:1,name:'DJ YS',item:base+'/'},
      {'@type':'ListItem',position:2,name:title,item:base+path},
    ],
  });
  return {'@context':context,'@graph':nodes};
}
