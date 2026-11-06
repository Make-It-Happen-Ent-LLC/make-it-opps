import { MediaArchive } from './MediaArchive';
import { PublishedCredentials } from './PublishedCredentials';
import { OfficialVideoSelections } from './OfficialVideoSelections';
import { MIHServicesReviews } from './MIHServicesReviews';
import { ScrollVideo } from './ScrollVideo';
import Image from 'next/image';
import { EventStory } from './EventStory';
import Link from 'next/link';
import { ArrowDownRight, ArrowRight, Check } from 'lucide-react';
import { AvailabilityForm } from '@/app/components/AvailabilityForm';
import { HeroVideo } from '@/app/components/HeroVideo';
import type { DjYsPage } from '@/lib/djys-pages';

type Visual = {
  kind?: 'image' | 'video';
  src: string;
  poster?: string;
  srcSet?: string;
  alt: string;
  label: string;
};

type RouteArt = {
  hero: string;
  heroAlt: string;
  heroVideo?: string;
  mark?: string;
  layout: 'wedding' | 'corporate' | 'live' | 'music' | 'about' | 'press' | 'planning';
  proofLabel: string;
  proofTitle: string;
  detailKicker: string;
  convictionEyebrow: string;
  convictionTitle: string;
  convictionAccent: string;
  convictionBody: string;
  finalEyebrow: string;
  finalTitle: string;
  visuals: Visual[];
};

const routeArt: Record<string, RouteArt> = {
  weddings: {
    hero: '/media/wedding-celebration-2026.webp',
    heroAlt: 'AI wedding creative: a joyful reception beneath warm lights',
    mark: '/media/ys-monogram-gold.webp',
    layout: 'wedding',
    proofLabel: 'THE NIGHT, IN MOTION',
    proofTitle: 'The moments are planned. The energy is read live.',
    detailKicker: 'What your celebration deserves',
    convictionEyebrow: 'PERSONAL BY DESIGN',
    convictionTitle: 'Prepared enough to feel',
    convictionAccent: 'completely natural.',
    convictionBody: 'Your guests should feel seen, the important moments should land cleanly, and the dance floor should sound like the people actually standing on it.',
    finalEyebrow: 'YOUR PEOPLE / YOUR DATE / YOUR NIGHT',
    finalTitle: 'Tell us what you are planning.',
    visuals: [
      { src: '/media/selects/wedding-dj-white-shirt-1600.webp', srcSet: '/media/selects/wedding-dj-white-shirt-800.webp 800w, /media/selects/wedding-dj-white-shirt-1600.webp 1600w', alt: 'DJ YS mixing at a wedding reception in a white shirt and hat', label: 'Wedding reception / the booth' },
      { src: '/media/selects/wedding-guest-sign-1600.webp', srcSet: '/media/selects/wedding-guest-sign-800.webp 800w, /media/selects/wedding-guest-sign-1600.webp 1600w', alt: 'A bride holding a lit Mr. and Mrs. sign beside the DJ booth at a wedding', label: 'The Taylors / wedding night' },
      { src: '/media/dj-ys-event-01.jpg', alt: 'DJ YS preparing music in an event booth', label: 'DJ YS / event preparation' },
      { src: '/media/dj-ys-live-smile.jpeg', alt: 'DJ YS smiling while performing', label: 'The energy / human' },
      { src: '/media/dj-ys-event-01.jpg', alt: 'DJ YS preparing music in a professional event booth', label: 'The preparation / exact' },
    ],
  },
  'weddings/planning-process': {
    hero: '/media/dj-ys-event-02.jpg',
    heroAlt: 'DJ equipment prepared for an event',
    mark: '/media/ys-monogram-gold.webp',
    layout: 'planning',
    proofLabel: 'CALM BEFORE THE FIRST SONG',
    proofTitle: 'One clear path from the first conversation to the final cue.',
    detailKicker: 'The planning path',
    convictionEyebrow: 'AFTER THE BOOKING',
    convictionTitle: 'One private place.',
    convictionAccent: 'Nothing scattered.',
    convictionBody: 'Portal access is never a public shortcut. It is issued only after a booking is accepted, so the right people can plan the real event together.',
    finalEyebrow: 'START WITH THE EVENT',
    finalTitle: 'See if the date and fit align.',
    visuals: [
    ],
  },
  'weddings/planners-and-venues': {
    hero: '',
    heroAlt: '',
    layout: 'planning',
    proofLabel: 'A BETTER CREATIVE PARTNER',
    proofTitle: 'Clear cues, clean communication, and respect for the room around the room.',
    detailKicker: 'Planner and venue alignment',
    convictionEyebrow: 'NO LAST-MINUTE GUESSING',
    convictionTitle: 'Protect the timeline.',
    convictionAccent: 'Keep the night alive.',
    convictionBody: 'Preparation should lower the pressure for the planner, venue, creative team, and couple without turning the celebration into a rigid program.',
    finalEyebrow: 'PLANNERS + VENUES',
    finalTitle: 'Bring DJ YS into the conversation.',
    visuals: [
    ],
  },
  'private-parties': {
    hero: '/media/dj-ys-event-02.jpg',
    heroAlt: 'DJ YS preparing event music equipment',
    layout: 'wedding',
    proofLabel: 'YOUR PEOPLE / YOUR CELEBRATION',
    proofTitle: 'Begin with your guests and the atmosphere you want.',
    detailKicker: 'How to begin',
    convictionEyebrow: 'PERSONAL BY DESIGN',
    convictionTitle: 'A room that feels',
    convictionAccent: 'like your people.',
    convictionBody: 'The event brief starts with the host, the occasion, and the crowd. Share the details you have, and leave the rest open for discussion.',
    finalEyebrow: 'YOUR EVENT / YOUR DATE',
    finalTitle: 'Tell us what you are celebrating.',
    visuals: [],
  },
  proms: {
    hero: '/media/dj-ys-live-smile.jpeg',
    heroAlt: 'DJ YS performing at music equipment',
    layout: 'corporate',
    proofLabel: 'PROM / SCHOOL CELEBRATIONS',
    proofTitle: 'Music should serve the audience and the occasion.',
    detailKicker: 'Your school event brief',
    convictionEyebrow: 'START WITH THE DETAILS',
    convictionTitle: 'Bring the plans.',
    convictionAccent: 'Build the atmosphere.',
    convictionBody: 'Share the school, the venue, the schedule, and any school guidelines for review before a scope is agreed.',
    finalEyebrow: 'SCHOOL / DATE / AUDIENCE',
    finalTitle: 'Start the prom inquiry.',
    visuals: [],
  },
  'corporate-events': {
    hero: '/media/redesign/corporate-ces-wide-1280.webp',
    heroAlt: 'DJ YS performing at a blue-lit exhibition booth beneath TCL signage',
    mark: '/media/make-it-happen-chrome.webp',
    layout: 'corporate',
    proofLabel: 'ENERGY WITH CONTROL',
    proofTitle: 'The room can move without the program losing its edge.',
    detailKicker: 'What your team can expect',
    convictionEyebrow: 'POLISHED, NEVER FLAT',
    convictionTitle: 'Read the audience.',
    convictionAccent: 'Respect the program.',
    convictionBody: 'The best corporate entertainment feels alive and intentional at the same time—responsive to the people in the room and accountable to the people running it.',
    finalEyebrow: 'CORPORATE + SPECIAL EVENTS',
    finalTitle: 'Start the event brief.',
    visuals: [
      { src: '/media/selects/corporate-fillmore-ballroom-1600.webp', srcSet: '/media/selects/corporate-fillmore-ballroom-800.webp 800w, /media/selects/corporate-fillmore-ballroom-1600.webp 1600w', alt: 'A packed ballroom with chandeliers seen from the DJ booth at The Fillmore', label: 'The Fillmore / from the booth' },
      { src: '/media/selects/corporate-ces-hisense-1600.webp', srcSet: '/media/selects/corporate-ces-hisense-800.webp 800w, /media/selects/corporate-ces-hisense-1600.webp 1600w', alt: 'DJ YS at a lit Hisense exhibition booth at CES', label: 'Hisense / CES Las Vegas' },
      { src: '/media/selects/corporate-ces-tcl-1600.webp', srcSet: '/media/selects/corporate-ces-tcl-800.webp 800w, /media/selects/corporate-ces-tcl-1600.webp 1600w', alt: 'DJ YS performing at the TCL booth with a laptop on a blue-lit stage', label: 'TCL / CES Las Vegas' },
      { kind: 'video', src: '/media/selected/ces-audiocu-portrait.mp4', poster: '/media/selected/ces-audiocu-poster.jpg', alt: 'DJ YS performing at the AudioCu booth at CES Las Vegas', label: 'AudioCu / CES Las Vegas 2025' },
      { src: '/media/drive/corporate-yahoo-1280.webp', srcSet: '/media/drive/corporate-yahoo-480.webp 480w, /media/drive/corporate-yahoo-768.webp 768w, /media/drive/corporate-yahoo-1280.webp 1280w', alt: 'DJ YS behind the decks in a yellow Yahoo shirt at a branded event', label: 'Yahoo / DJ YS behind the decks' },
      { src: '/media/drive/corporate-verizon-1280.webp', srcSet: '/media/drive/corporate-verizon-480.webp 480w, /media/drive/corporate-verizon-768.webp 768w, /media/drive/corporate-verizon-1280.webp 1280w', alt: 'DJ YS at the turntables in front of a colorful Verizon event backdrop', label: 'Verizon / DJ YS at the turntables' },
    ],
  },
  live: {
    hero: '/media/field-notes/soundset-stage.webp',
    heroAlt: 'DJ YS on the microphone beside a live outdoor festival audience',
    mark: '/media/ys-monogram-gold.webp',
    layout: 'live',
    proofLabel: 'REAL PERFORMANCE FOOTAGE / DJ YS',
    proofTitle: 'Timing becomes visible when the whole room answers back.',
    detailKicker: 'Built for live pressure',
    convictionEyebrow: 'NO AUTOPILOT',
    convictionTitle: 'Stay connected when',
    convictionAccent: 'the room changes.',
    convictionBody: 'Live performance is a sequence of decisions: hold, switch, recover, build, and know exactly when the next moment is ready.',
    finalEyebrow: 'TALENT + LIVE BOOKING',
    finalTitle: 'Put DJ YS in the room.',
    visuals: [
      { src: '/media/selects/nightlife-kitchen-hands-1600.webp', srcSet: '/media/selects/nightlife-kitchen-hands-800.webp 800w, /media/selects/nightlife-kitchen-hands-1600.webp 1600w', alt: 'DJ YS striking a pose behind the decks in front of glowing amber panels', label: 'Nightlife / the booth' },
      { src: '/media/selects/nightlife-smile-decks-1600.webp', srcSet: '/media/selects/nightlife-smile-decks-800.webp 800w, /media/selects/nightlife-smile-decks-1600.webp 1600w', alt: 'DJ YS smiling in a hoodie while mixing in a neon-lit venue', label: 'Nightlife / on the decks' },
      { src: '/media/selects/nightlife-vinyl-booth-1600.webp', srcSet: '/media/selects/nightlife-vinyl-booth-800.webp 800w, /media/selects/nightlife-vinyl-booth-1600.webp 1600w', alt: 'DJ YS mixing on a turntable setup with a laptop in a club', label: 'Nightlife / vinyl and laptop' },
      { src: '/media/selects/live-dj-dark-1600.webp', srcSet: '/media/selects/live-dj-dark-800.webp 800w, /media/selects/live-dj-dark-1600.webp 1600w', alt: 'DJ YS in headphones mixing on stage in low light', label: 'On stage / live set' },
      { src: '/media/selects/live-stage-screen-1600.webp', srcSet: '/media/selects/live-stage-screen-800.webp 800w, /media/selects/live-stage-screen-1600.webp 1600w', alt: 'DJ YS on a large stage screen as the official DJ of the Wild', label: 'Official DJ of the Wild / live stage' },
      { kind: 'video', src: '/media/archive/reel-01.mp4', poster: '/media/archive/poster-01.webp', alt: 'DJ YS at the decks facing an engaged nightclub crowd', label: 'Inside the club / live footage' },
      { kind: 'video', src: '/media/selected/live-palace-opening-set.mp4', poster: '/media/selected/live-palace-opening-set-poster.jpg', alt: 'DJ YS on the decks during an opening set, with a packed theater floor behind him', label: 'The Palace / opening set' },
    ],
  },
  music: {
    hero: '/media/redesign/sports-xgames-action-1280.webp',
    heroAlt: 'DJ YS mixing at a controller with headphones on in front of an X Games backdrop',
    layout: 'music',
    proofLabel: 'PRESS PLAY ON THE REAL ROOM',
    proofTitle: 'Music is context, timing, tension, and release—not a fixed list.',
    detailKicker: 'The instinct behind the selection',
    convictionEyebrow: 'LISTEN WITH INTENTION',
    convictionTitle: 'The next record should',
    convictionAccent: 'mean something.',
    convictionBody: 'Explore real performance moments and follow the choices that shape the room. Watch when you are ready, then bring that energy to your own event.',
    finalEyebrow: 'WATCH THE ENERGY',
    finalTitle: 'Watch the archive.',
    visuals: [
      { kind: 'video', src: '/media/archive/reel-07.mp4', poster: '/media/archive/poster-07.webp', alt: 'Wide nightclub booth and crowd footage', label: 'Selection / in the room' },
    ],
  },
  about: {
    hero: '/media/dj-ys-portrait.jpeg',
    heroAlt: 'Jordan Townsend, DJ YS',
    mark: '/media/ys-monogram-gold.webp',
    layout: 'about',
    proofLabel: 'THE PERSON BEHIND THE ROOM',
    proofTitle: 'Preparation creates calm. Curiosity keeps the performance human.',
    detailKicker: 'Jordan Townsend / DJ YS',
    convictionEyebrow: 'ONE INSTINCT / DIFFERENT ROOMS',
    convictionTitle: 'Listen closely.',
    convictionAccent: 'Make the next choice count.',
    convictionBody: 'The setting can be intimate, formal, loud, or fast-moving. The job stays human: understand why people are there and help the room become itself.',
    finalEyebrow: 'MEET THE NIGHT WITH INTENTION',
    finalTitle: 'Bring the room into focus.',
    visuals: [
      { src: '/media/selects/sports-frozen-four-1600.webp', srcSet: '/media/selects/sports-frozen-four-800.webp 800w, /media/selects/sports-frozen-four-1600.webp 1600w', alt: 'DJ YS standing in front of the 2024 Mens Frozen Four Saint Paul banner', label: '2024 Frozen Four / Saint Paul' },
      { src: '/media/selects/travel-delta-tarmac-1600.webp', srcSet: '/media/selects/travel-delta-tarmac-800.webp 800w, /media/selects/travel-delta-tarmac-1600.webp 1600w', alt: 'DJ YS on an airport tarmac in front of a Delta Connection jet', label: 'On the road / available for travel' },
      { kind: 'video', src: '/media/archive/reel-17.mp4', poster: '/media/archive/poster-17.webp', alt: 'DJ YS smiling and gesturing beside the controller', label: 'Jordan / room connection' },
    ],
  },
  press: {
    hero: '',
    heroAlt: '',
    layout: 'press',
    proofLabel: 'FROM THE SOURCE',
    proofTitle: 'The story, the sources, and the right booking contact.',
    detailKicker: 'For media, venues, and talent buyers',
    convictionEyebrow: 'ACCURATE BY DEFAULT',
    convictionTitle: 'Use the real story.',
    convictionAccent: 'Ask for the right files.',
    convictionBody: 'Public facts stay concise. High-resolution imagery, extended biography material, and booking details are shared through the appropriate request path.',
    finalEyebrow: 'PRESS + BOOKING',
    finalTitle: 'Request the current materials.',
    visuals: [
    ],
  },
};

function LegalExperience({ page }: { page: DjYsPage }) {
  return <main id="main" className="px-legal">
    <header><p>{page.label}</p><h1>{page.headline}</h1><span>{page.intro}</span></header>
    <div className="px-legal-copy">{page.sections.map((section) => <section key={section.title}><h2>{section.title}</h2><p>{section.body}</p></section>)}</div>
  </main>;
}

function ContactExperience({ initialEventType = '' }: { initialEventType?: string }) {
  return <main id="main" className="px-contact-page">
    <AvailabilityForm initialEventType={initialEventType} headingAs="h1" />
  </main>;
}

function ExperienceRail({ routeKey }: { routeKey: string }) {
  return <nav className="px-route-rail" aria-label="Choose an event experience">
    <Link className={routeKey === 'weddings' ? 'is-active' : ''} aria-current={routeKey === 'weddings' ? 'page' : undefined} href="/weddings"><span>01</span>Weddings</Link>
    <Link className={routeKey === 'corporate-events' ? 'is-active' : ''} aria-current={routeKey === 'corporate-events' ? 'page' : undefined} href="/corporate-events"><span>02</span>Corporate</Link>
    <Link className={routeKey === 'live' ? 'is-active' : ''} aria-current={routeKey === 'live' ? 'page' : undefined} href="/live"><span>03</span>Live</Link>
  </nav>;
}

function ProofBoard({ art, routeKey }: { art: RouteArt; routeKey:string }) {
  return <section className={`px-proof-board px-proof-${art.layout}`} aria-labelledby="proof-board-title">
    <header><h2 id="proof-board-title">{art.proofTitle}</h2></header>
    <div className="px-proof-grid">
      {art.visuals.map((visual, index) => <figure data-media-slot={`${routeKey}-proof-${index}`} key={`${visual.src}-${index}`}>
        {visual.kind === 'video' ? <ScrollVideo src={visual.src} poster={visual.poster ?? ''} label={visual.alt} captions={visual.src.includes('/archive/') ? '/media/dj-ys-performance-captions.vtt' : visual.src.includes('arena') ? '/media/dj-ys-arena-captions.vtt' : undefined} /> : <picture>{visual.srcSet && <source type="image/webp" srcSet={visual.srcSet} sizes="(max-width: 820px) 100vw, 34vw" />}<Image src={visual.src} alt={visual.alt} fill quality={78} sizes="(max-width: 820px) 100vw, 42vw" /></picture>}
        <figcaption><span>{String(index + 1).padStart(2, '0')}</span>{visual.label}</figcaption>
      </figure>)}
    </div>
  </section>;
}

export function PublicExperiencePage({ routeKey, page, initialEventType = '' }: { routeKey: string; page: DjYsPage; initialEventType?: string }) {
  if (routeKey === 'weddings' || routeKey === 'private-parties' || routeKey === 'proms') return <EventStory routeKey={routeKey} />;
  if (page.theme === 'legal') return <LegalExperience page={page} />;
  if (routeKey === 'contact' || routeKey === 'booking') return <ContactExperience key={initialEventType} initialEventType={initialEventType} />;

  const art: RouteArt = routeKey === 'sports' ? { ...routeArt.live,
    hero:'/media/arena-hero-poster.jpg',heroVideo:'/media/arena-hero-original-1080.mp4',heroAlt:'DJ YS performing from an arena booth',
    proofLabel:'INSIDE THE BUILDING',proofTitle:'Behind the decks. Part of the night.',detailKicker:'Sports and arena production',convictionEyebrow:'THE WHOLE BUILDING',convictionTitle:'Every cue.',convictionAccent:'Every reaction.',convictionBody:'Arena work brings music, live timing and crowd response into the same moment.',finalEyebrow:'SPORTS + ARENAS',finalTitle:'Check your date.',
    visuals:[{src:'/media/selected/arena-jersey-20.jpeg',alt:'Back view of a DJ YS number 20 jersey overlooking an ice arena',label:'A view of the whole building'},{src:'/media/dj-ys-wild-on-ice.jpeg',alt:'DJ YS on the ice at a Minnesota Wild arena',label:'On the ice / DJ YS'},{src:'/media/field-notes/arena-booth.webp',alt:'DJ YS beside the decks inside an arena',label:'Behind the cues'}]
  } : routeKey === 'live-music' ? {...routeArt.live,
    hero:'/media/field-notes/soundset-stage.webp',heroAlt:'DJ YS on an outdoor festival stage',
    proofLabel:'ON STAGE',proofTitle:'A microphone. A crowd. A live connection.',detailKicker:'Artist and festival appearances',convictionEyebrow:'LIVE PERFORMANCE',convictionTitle:'From the first entrance',convictionAccent:'to the final handoff.',convictionBody:'On-stage work follows the artist, the audience and the production around them.',finalEyebrow:'ARTISTS + FESTIVALS',finalTitle:'Build the live set.',
    visuals:[{src:'/media/field-notes/first-avenue-clean.webp',alt:'DJ YS on the microphone at First Avenue under blue and yellow lighting',label:'First Avenue / from the source archive'},{src:'/media/field-notes/soundset-close-clean.webp',alt:'DJ YS on the microphone in the supplied Soundset archive',label:'Soundset / on the microphone'}]
  } : routeArt[routeKey] ?? {...routeArt.about,hero:'',visuals:[]};
  const isPrimaryExperience = routeKey === 'weddings' || routeKey === 'corporate-events' || routeKey === 'live';
  const kicker = routeKey === 'weddings' ? 'The wedding should sound like your people' : page.label;

  return <main id="main" className={`px-page px-theme-${page.theme} px-route-${art.layout} px-key-${routeKey.replaceAll("/", "-")}`}>
    <section data-media-slot={`${routeKey}-hero`} className={`px-hero ${!art.hero?'px-hero-type':''}`} aria-labelledby="px-title">
      <div className="px-hero-media">
        {!art.hero ? null : art.heroVideo ? <HeroVideo src={art.heroVideo} poster={art.hero} /> : <Image src={art.hero} alt={art.heroAlt} fill priority quality={78} sizes="100vw" />}
        <div className="px-hero-wash" aria-hidden="true" />
      </div>
      {art.mark ? <Image className="px-hero-mark" src={art.mark} alt="" width={1024} height={1536} unoptimized aria-hidden="true" /> : null}
      <div className="px-hero-copy">
        <p>{kicker}</p>
        <h1 id="px-title">{page.headline}</h1>
        <div><span>{page.intro}</span><Link href={page.ctaHref}>{page.cta}<ArrowDownRight aria-hidden="true" /></Link></div>
      </div>
      <span className="px-scroll-cue">{'See the proof'} <ArrowDownRight aria-hidden="true" /></span>
    </section>

    {isPrimaryExperience ? <ExperienceRail routeKey={routeKey} /> : null}
    {art.layout === 'planning' ? <nav className="px-subroute-nav" aria-label="Wedding experience"><Link aria-current={routeKey === 'weddings' ? 'page' : undefined} href="/weddings">Wedding experience</Link><Link aria-current={routeKey === 'weddings/planning-process' ? 'page' : undefined} href="/weddings/planning-process">Planning process</Link><Link aria-current={routeKey === 'weddings/planners-and-venues' ? 'page' : undefined} href="/weddings/planners-and-venues">Planners + venues</Link></nav> : null}

    {routeKey==='music'&&<><OfficialVideoSelections kind="mix"/><MediaArchive/></>}
    <section className="px-manifesto">
      <p>{art.proofLabel}</p>
      <h2>{page.proof}</h2>
    </section>

    {art.visuals.length>0&&<div data-media-slot={`${routeKey}-proof`}><ProofBoard art={art} routeKey={routeKey} /></div>}


    {routeKey==='corporate-events'&&<OfficialVideoSelections kind="corporate"/>}<section className="px-detail px-detail-text">
      <div>
        <p className="px-kicker">{art.detailKicker}</p>
        {page.sections.map((section, index) => <article key={section.title}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          <div><h2>{section.title}</h2><p>{section.body}</p>{section.points ? <ul>{section.points.map((point) => <li key={point}><Check aria-hidden="true" />{point}</li>)}</ul> : null}</div>
        </article>)}
      </div>
    </section>

    {routeKey==='press'&&<><div className="press-identity"><strong>DJ YS</strong><span>Jordan Townsend · Minneapolis, Minnesota</span><Link href="/booking">Request press materials</Link></div><PublishedCredentials/></>}
    <section className="px-conviction">
      <span aria-hidden="true">YS</span>
      <p className="px-conviction-kicker">{art.convictionEyebrow}</p>
      <h2>{art.convictionTitle}<br /><em>{art.convictionAccent}</em></h2>
      <p>{art.convictionBody}</p>
    </section>

    {routeKey==='corporate-events'&&<MIHServicesReviews context="corporate"/>}<section className="px-final">
      <div><p>{art.finalEyebrow}</p><h2>{art.finalTitle}</h2></div>
      <Link href={page.ctaHref}>{page.cta}<ArrowRight aria-hidden="true" /></Link>
    </section>
  </main>;
}
