import { MediaArchive } from './MediaArchive';
import { PublishedCredentials } from './PublishedCredentials';
import { OfficialVideoSelections } from './OfficialVideoSelections';
import { MIHServicesReviews } from './MIHServicesReviews';
import { ScrollVideo } from './ScrollVideo';
import Image from 'next/image';
import { WeddingExperience } from './WeddingExperience';
import Link from 'next/link';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { AvailabilityForm } from '@/app/components/AvailabilityForm';
import { HeroVideo } from '@/app/components/HeroVideo';
import type { DjYsPage } from '@/lib/djys-pages';
import { ExperienceLinks } from './ExperienceLinks';
import styles from './PublicJourney.module.css';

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
  layout: 'wedding' | 'corporate' | 'live' | 'music' | 'about' | 'press' | 'planning' | 'company';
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
      { src: '/media/wedding-first-dance-2026.webp', alt: 'AI wedding creative: an intimate first dance', label: 'The first dance / AI wedding creative' },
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
  'corporate-events': {
    hero: '/media/drive/corporate-yahoo-1280.webp',
    heroAlt: 'DJ YS behind the decks in a yellow Yahoo shirt at a branded corporate event',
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
      { src: '/media/drive/corporate-verizon-1280.webp', srcSet: '/media/drive/corporate-verizon-480.webp 480w, /media/drive/corporate-verizon-768.webp 768w, /media/drive/corporate-verizon-1280.webp 1280w', alt: 'DJ YS at the turntables in front of a colorful Verizon event backdrop', label: 'Verizon / branded floor' },
      { kind: 'video', src: '/media/selected/corporate-namm-booth.mp4', poster: '/media/selected/corporate-namm-booth-poster.jpg', alt: 'DJ YS performing at a branded NAMM booth', label: 'NAMM / booth performance' },
      { src: '/media/redesign/corporate-ces-portrait-1600.webp', srcSet: '/media/redesign/corporate-ces-portrait-480.webp 480w, /media/redesign/corporate-ces-portrait-768.webp 768w, /media/redesign/corporate-ces-portrait-1280.webp 1280w, /media/redesign/corporate-ces-portrait-1600.webp 1600w', alt: 'DJ YS at a CES exhibition booth under cool stage lighting', label: 'CES / brand booth' },
    ],
  },
  live: {
    // packed-club is warm/green authentic floor light — live-booth still is baked purple.
    hero: '/media/field-notes/packed-club.webp',
    heroVideo: '/media/selected/live-palace-opening-set.mp4',
    heroAlt: 'A packed nightclub crowd facing the DJ booth',
    mark: '/media/ys-monogram-gold.webp',
    layout: 'live',
    proofLabel: 'CLUB ENERGY / DJ YS',
    proofTitle: 'Timing becomes visible when the whole room answers back.',
    detailKicker: 'Built for live pressure',
    convictionEyebrow: 'NO AUTOPILOT',
    convictionTitle: 'Stay connected when',
    convictionAccent: 'the room changes.',
    convictionBody: 'Live performance is a sequence of decisions: hold, switch, recover, build, and know exactly when the next moment is ready.',
    finalEyebrow: 'NIGHTLIFE + LIVE BOOKING',
    finalTitle: 'Put DJ YS in the room.',
    visuals: [
      { src: '/media/redesign/live-microphone-1600.webp', srcSet: '/media/redesign/live-microphone-480.webp 480w, /media/redesign/live-microphone-768.webp 768w, /media/redesign/live-microphone-1280.webp 1280w, /media/redesign/live-microphone-1600.webp 1600w', alt: 'Close detail of a live microphone at the booth', label: 'Mic / live detail' },
      { src: '/media/field-notes/club-booth.webp', alt: 'DJ YS working from a nightclub booth', label: 'Inside the booth' },
      { src: '/media/archive/poster-07.webp', alt: 'Wide nightclub booth and crowd', label: 'Selection / in the room' },
    ],
  },
  music: {
    hero: '/media/studio-mic-hero.webp',
    heroAlt: 'DJ YS at a studio microphone in a black hoodie, mid-conversation',
    mark: '/media/ys-mark-rosegold.webp',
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
      { src: '/media/redesign/nightclub-decks-crowd-1280.webp', srcSet: '/media/redesign/nightclub-decks-crowd-480.webp 480w, /media/redesign/nightclub-decks-crowd-768.webp 768w, /media/redesign/nightclub-decks-crowd-1280.webp 1280w', alt: 'DJ YS at the decks with a packed nightclub floor behind him', label: 'Decks / the room answering back' },
      { src: '/media/redesign/live-microphone-1280.webp', srcSet: '/media/redesign/live-microphone-480.webp 480w, /media/redesign/live-microphone-768.webp 768w, /media/redesign/live-microphone-1280.webp 1280w', alt: 'DJ YS on a handheld microphone under stage light', label: 'Microphone / live timing' },
      { kind: 'video', src: '/media/archive/reel-07.mp4', poster: '/media/archive/poster-07.webp', alt: 'Wide nightclub booth and crowd footage', label: 'Selection / in the room' },
    ],
  },
  about: {
    hero: '/media/studio-mic-hero.webp',
    heroAlt: 'Jordan Townsend, DJ YS, at a studio microphone',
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
      { src: '/media/studio-mic-proof.webp', alt: 'Studio portrait of DJ YS behind the microphone', label: 'Jordan / in the booth' },
      { src: '/media/field-notes/first-avenue-clean.webp', alt: 'DJ YS on the microphone at First Avenue under blue and yellow lighting', label: 'First Avenue / from the archive' },
      { kind: 'video', src: '/media/selected/live-palace-opening-set.mp4', poster: '/media/selected/live-palace-opening-set-poster.jpg', alt: 'DJ YS on the decks during an opening set, with a packed theater floor behind him', label: 'The Palace / opening set' },
    ],
  },
  'make-it-happen': {
    hero: '/media/reference/turntables.jpg',
    heroAlt: 'DJ YS’s turntables and laptop set up for an event',
    layout: 'company',
    proofLabel: 'THE WORK BEFORE SHOWTIME',
    proofTitle: '',
    detailKicker: 'How we work',
    convictionEyebrow: 'ONE POINT OF CONTACT',
    convictionTitle: 'Plan the moments.',
    convictionAccent: 'Leave room for the night.',
    convictionBody: 'For weddings and company events, the people running the room know the next cue. The guests just get to enjoy it.',
    finalEyebrow: 'WEDDINGS + COMPANY EVENTS',
    finalTitle: 'Tell us what you’re planning.',
    visuals: [],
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

const destinationLinks: Record<string, { href: string; label: string }> = {
  'corporate-events': { href: '/make-it-happen', label: 'How we work' },
  'live-music': { href: '/live', label: 'Explore nightlife' },
  live: { href: '/live-music', label: 'Explore artist bookings' },
  sports: { href: '/corporate-events', label: 'Explore brand events' },
  music: { href: '/about', label: 'Meet DJ YS' },
  about: { href: '/#career', label: 'See career highlights' },
  'make-it-happen': { href: '#experience-intro', label: 'See how we work' },
};

function ProofBoard({ art, routeKey }: { art: RouteArt; routeKey:string }) {
  return <section className={`px-proof-board px-proof-${art.layout}`} aria-labelledby="proof-board-title">
    <header><h2 id="proof-board-title">{art.proofTitle}</h2></header>
    <div className="px-proof-grid">
      {art.visuals.map((visual, index) => <figure data-media-slot={`${routeKey}-proof-${index}`} key={`${visual.src}-${index}`}>
        {visual.kind === 'video' ? <ScrollVideo src={visual.src} poster={visual.poster ?? ''} label={visual.alt} captions={visual.src.includes('/archive/') ? '/media/dj-ys-performance-captions.vtt' : visual.src.includes('arena') ? '/media/dj-ys-arena-captions.vtt' : undefined} /> : <picture>{visual.srcSet && <source type="image/webp" srcSet={visual.srcSet} sizes="(max-width: 820px) 100vw, 34vw" />}<Image src={visual.src} alt={visual.alt} fill unoptimized sizes="(max-width: 820px) 100vw, 42vw" /></picture>}
        <figcaption><span>{String(index + 1).padStart(2, '0')}</span>{visual.label}</figcaption>
      </figure>)}
    </div>
  </section>;
}

export function PublicExperiencePage({ routeKey, page, initialEventType = '' }: { routeKey: string; page: DjYsPage; initialEventType?: string }) {
  if (routeKey === 'weddings') return <WeddingExperience />;
  if (page.theme === 'legal') return <LegalExperience page={page} />;
  if (routeKey === 'contact' || routeKey === 'booking') return <ContactExperience key={initialEventType} initialEventType={initialEventType} />;

  const art: RouteArt = routeKey === 'sports' ? { ...routeArt.live,
    hero:'/media/arena-hero-poster.jpg',heroVideo:'/media/arena-hero-original-1080.mp4',heroAlt:'DJ YS performing from an arena booth',
    proofLabel:'INSIDE THE BUILDING',proofTitle:'Behind the decks. Part of the night.',detailKicker:'Sports and arena production',convictionEyebrow:'THE WHOLE BUILDING',convictionTitle:'Every cue.',convictionAccent:'Every reaction.',convictionBody:'Arena work brings music, live timing and crowd response into the same moment.',finalEyebrow:'SPORTS + ARENAS',finalTitle:'Check your date.',
    visuals:[{src:'/media/arena-jersey-proof.webp',alt:'Cropped view of a DJ YS number 20 jersey overlooking a packed arena',label:'A view of the whole building'},{src:'/media/arena-jersey-phones-proof.webp',alt:'Cropped arena proof with phone lights in the stands',label:'Phone lights / the stands'},{src:'/media/field-notes/arena-booth.webp',alt:'DJ YS beside the decks inside an arena',label:'Behind the cues'}]
  } : routeKey === 'live-music' ? {...routeArt.live,
    hero:'/media/field-notes/soundset-stage.webp',heroVideo:undefined,heroAlt:'DJ YS on an outdoor festival stage',
    proofLabel:'ON STAGE',proofTitle:'A microphone. A crowd. A live connection.',detailKicker:'Artist and festival appearances',convictionEyebrow:'LIVE PERFORMANCE',convictionTitle:'From the first entrance',convictionAccent:'to the final handoff.',convictionBody:'On-stage work follows the artist, the audience and the production around them.',finalEyebrow:'ARTISTS + FESTIVALS',finalTitle:'Build the live set.',
    visuals:[{src:'/media/field-notes/first-avenue-clean.webp',alt:'DJ YS on the microphone at First Avenue under blue and yellow lighting',label:'First Avenue / from the source archive'},{src:'/media/field-notes/soundset-close-clean.webp',alt:'DJ YS on the microphone in the supplied Soundset archive',label:'Soundset / on the microphone'}]
  } : routeArt[routeKey] ?? {...routeArt.about,hero:'',visuals:[]};
  const nextDestination = destinationLinks[routeKey];
  const splitHero = routeKey === 'make-it-happen' || routeKey === 'about';
  const musicHero = routeKey === 'music';

  return <main id="main" className={`px-page px-theme-${page.theme} px-route-${art.layout} px-key-${routeKey.replaceAll("/", "-")}${nextDestination ? ` ${styles.journey}` : ''}${splitHero ? ` ${styles.splitJourney}` : ''}`}>
    {musicHero ? (
      <section data-media-slot="music-hero" className="mx-music-hero" aria-labelledby="px-title">
        <figure className="mx-music-plate">
          <div className="mx-music-plate-inner">
            <Image src="/media/studio-mic-plate.webp" alt={art.heroAlt} fill priority unoptimized sizes="(max-width: 900px) 100vw, 46vw" />
          </div>
          <div className="mx-music-grain" aria-hidden="true" />
        </figure>
        <div className="mx-music-copy">
          <p className="mx-music-brand">DJ YS<span>Make It Happen · Music</span></p>
          <div className="mx-music-mid">
            <p className="mx-music-kicker">{page.label}</p>
            <h1 id="px-title" className="mx-music-display">The room changes.<em>The instinct stays.</em></h1>
          </div>
          <div className="mx-music-foot">
            <p className="mx-music-lede">{page.intro}</p>
            <Link className="mx-music-cta" href={page.ctaHref}>{page.cta}<ArrowUpRight aria-hidden="true" /></Link>
            {nextDestination ? <p className="mx-music-quiet"><Link href={nextDestination.href}>{nextDestination.label}</Link></p> : null}
          </div>
        </div>
      </section>
    ) : (
    <section data-media-slot={`${routeKey}-hero`} className={`px-hero ${!art.hero?'px-hero-type':''}`} aria-labelledby="px-title">
      <div className="px-hero-media">
        {!art.hero ? null : art.heroVideo ? <HeroVideo src={art.heroVideo} poster={art.hero} /> : <Image src={art.hero} alt={art.heroAlt} fill priority unoptimized sizes={splitHero ? '(max-width: 820px) 100vw, 50vw' : '100vw'} />}
        <div className="px-hero-wash" aria-hidden="true" />
      </div>
      {art.mark && !splitHero ? <Image className="px-hero-mark" src={art.mark} alt="" width={1024} height={1536} unoptimized aria-hidden="true" /> : null}
      <div className="px-hero-copy">
        <p>{page.label}</p>
        <h1 id="px-title">{routeKey === 'make-it-happen' ? <>Make It Happen <em>Entertainment</em></> : page.headline}</h1>
        {nextDestination ? <div className={styles.heroBrief}>
          <span>{page.intro}</span>
          <div className={styles.heroActions}>
            <Link className={styles.bookAction} href={page.ctaHref}>{page.cta}<ArrowUpRight aria-hidden="true" /></Link>
            <Link className={styles.nextAction} href={nextDestination.href}>{nextDestination.label}<ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </div> : <div><span>{page.intro}</span><Link href={page.ctaHref}>{page.cta}<ArrowDownRight aria-hidden="true" /></Link></div>}
      </div>
    </section>
    )}

    {art.layout === 'planning' ? <nav className="px-subroute-nav" aria-label="Wedding experience"><Link aria-current={routeKey === 'weddings' ? 'page' : undefined} href="/weddings">Wedding experience</Link><Link aria-current={routeKey === 'weddings/planning-process' ? 'page' : undefined} href="/weddings/planning-process">Planning process</Link><Link aria-current={routeKey === 'weddings/planners-and-venues' ? 'page' : undefined} href="/weddings/planners-and-venues">Planners + venues</Link></nav> : null}

    {routeKey==='music'&&<><OfficialVideoSelections kind="mix"/><MediaArchive/></>}
    <section id="experience-intro" className="px-manifesto">
      <p>{art.proofLabel}</p>
      <h2>{page.proof}</h2>
    </section>

    {routeKey === 'make-it-happen' && <nav className={styles.companyServices} aria-label="Make It Happen services">
      <Link href="/weddings">Weddings<ArrowUpRight aria-hidden="true" /></Link>
      <Link href="/corporate-events">Company events<ArrowUpRight aria-hidden="true" /></Link>
    </nav>}

    {art.visuals.length>0&&<div data-media-slot={`${routeKey}-proof`}><ProofBoard art={art} routeKey={routeKey} /></div>}


    {routeKey==='corporate-events'&&<OfficialVideoSelections kind="corporate"/>}<section className="px-detail px-detail-text">
      <div>
        <p className="px-kicker">{art.detailKicker}</p>
        {routeKey === 'live-music' && <article aria-labelledby="one-b-different-credit">
          <span aria-hidden="true">YS</span>
          <div>
            <h2 id="one-b-different-credit">1B Different</h2>
            <p>Jordan Townsend is the lead DJ for 1B Different.</p>
          </div>
        </article>}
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
    {nextDestination && <ExperienceLinks routeKey={routeKey} />}
  </main>;
}
