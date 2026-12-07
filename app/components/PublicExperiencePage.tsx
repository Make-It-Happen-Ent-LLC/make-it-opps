import { AvailabilityForm } from './AvailabilityForm';
import type { DjYsPage } from '@/lib/djys-pages';
import { WeddingExperience } from './WeddingExperience';
import { StudioExperience } from './StudioExperience';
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
    hero: '/media/studio-originals/corporate-2800.webp',
    heroAlt: 'DJ YS behind the decks at the AudioCu booth at CES',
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
      { kind: 'video', src: '/media/selected/ces-audiocu-portrait.mp4', poster: '/media/selected/ces-audiocu-poster.jpg', alt: 'DJ YS performing at the AudioCu booth at CES Las Vegas', label: 'AudioCu / CES Las Vegas 2025' },
      { src: '/media/drive/corporate-yahoo-1280.webp', srcSet: '/media/drive/corporate-yahoo-480.webp 480w, /media/drive/corporate-yahoo-768.webp 768w, /media/drive/corporate-yahoo-1280.webp 1280w', alt: 'DJ YS behind the decks in a yellow Yahoo shirt at a branded event', label: 'Yahoo / DJ YS behind the decks' },
      { src: '/media/drive/corporate-verizon-1280.webp', srcSet: '/media/drive/corporate-verizon-480.webp 480w, /media/drive/corporate-verizon-768.webp 768w, /media/drive/corporate-verizon-1280.webp 1280w', alt: 'DJ YS at the turntables in front of a colorful Verizon event backdrop', label: 'Verizon / DJ YS at the turntables' },
    ],
  },
  live: {
    hero: '/media/studio-originals/artist-smile-2400.webp',
    heroAlt: 'DJ YS smiling behind the decks at a live event',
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
      { kind: 'video', src: '/media/archive/reel-01.mp4', poster: '/media/archive/poster-01.webp', alt: 'DJ YS at the decks facing an engaged nightclub crowd', label: 'Inside the club / live footage' },
      { kind: 'video', src: '/media/selected/live-palace-opening-set.mp4', poster: '/media/selected/live-palace-opening-set-poster.jpg', alt: 'DJ YS on the decks during an opening set, with a packed theater floor behind him', label: 'The Palace / opening set' },
    ],
  },
  music: {
    hero: '/media/studio-originals/performance-2800.webp',
    heroAlt: 'DJ YS concentrating on the mix with headphones on',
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
      { kind: 'video', src: '/media/archive/reel-17.mp4', poster: '/media/archive/poster-17.webp', alt: 'DJ YS smiling and gesturing beside the controller', label: 'Jordan / room connection' },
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

export function PublicExperiencePage({ routeKey, page, initialEventType = '' }: { routeKey: string; page: DjYsPage; initialEventType?: string }) {
  if (routeKey === 'weddings') return <WeddingExperience />;
  if (page.theme === 'legal') return <LegalExperience page={page} />;
  if (routeKey === 'contact' || routeKey === 'booking') return <ContactExperience key={initialEventType} initialEventType={initialEventType} />;
  const art: RouteArt = routeKey === 'sports' ? { ...routeArt.live,
    hero:'/media/studio-originals/performance-2800.webp',heroAlt:'DJ YS concentrating on the mix behind the decks',
    proofLabel:'INSIDE THE BUILDING',proofTitle:'Behind the decks. Part of the night.',detailKicker:'Sports and arena production',convictionEyebrow:'THE WHOLE BUILDING',convictionTitle:'Every cue.',convictionAccent:'Every reaction.',convictionBody:'Arena work brings music, live timing and crowd response into the same moment.',finalEyebrow:'SPORTS + ARENAS',finalTitle:'Check your date.',
    visuals:[{src:'/media/selected/arena-jersey-20.jpeg',alt:'Back view of a DJ YS number 20 jersey overlooking an ice arena',label:'A view of the whole building'},{src:'/media/dj-ys-wild-on-ice.jpeg',alt:'DJ YS on the ice at a Minnesota Wild arena',label:'On the ice / DJ YS'},{src:'/media/field-notes/arena-booth.webp',alt:'DJ YS beside the decks inside an arena',label:'Behind the cues'}]
  } : routeKey === 'live-music' ? {...routeArt.live,
    hero:'/media/studio-originals/live-stage-2800.webp',heroAlt:'DJ YS performing on a live stage',
    proofLabel:'ON STAGE',proofTitle:'A microphone. A crowd. A live connection.',detailKicker:'Artist and festival appearances',convictionEyebrow:'LIVE PERFORMANCE',convictionTitle:'From the first entrance',convictionAccent:'to the final handoff.',convictionBody:'On-stage work follows the artist, the audience and the production around them.',finalEyebrow:'ARTISTS + FESTIVALS',finalTitle:'Build the live set.',
    visuals:[{src:'/media/field-notes/first-avenue-clean.webp',alt:'DJ YS on the microphone at First Avenue under blue and yellow lighting',label:'First Avenue / from the source archive'},{src:'/media/field-notes/soundset-close-clean.webp',alt:'DJ YS on the microphone in the supplied Soundset archive',label:'Soundset / on the microphone'}]
  } : routeArt[routeKey] ?? {...routeArt.about,hero:'',visuals:[]};
  return <StudioExperience routeKey={routeKey} page={page} art={art}/>;
}
