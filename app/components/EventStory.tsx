import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { AvailabilityForm } from './AvailabilityForm';
import { EventStoryMotion } from './EventStoryMotion';

type Photo = { src: string; srcSet?: string; alt: string };
type StoryKey = 'weddings' | 'private-parties' | 'proms';
type Story = {
  tone: string;
  eyebrow: string;
  headline: [string, string];
  lede: string;
  hero: Photo;
  cta: string;
  eventType: string;
  intro: { label: string; title: string; body: string };
  timeline: { label: string; title: string; steps: [string, string, string][] };
  gallery: Photo[];
  promises: { label: string; title: string; items: [string, string][] };
  policy?: { label: string; title: string; items: [string, string][] };
  packages: { label: string; title: string; items: [string, string, string[]][] };
  faq: [string, string][];
  formTitle: string;
  formBody: string;
};

const w = (name: string, widths: number[], dir = 'redesign') => ({
  src: `/media/${dir}/${name}-${widths[widths.length - 1]}.webp`,
  srcSet: widths.map((n) => `/media/${dir}/${name}-${n}.webp ${n}w`).join(', '),
});
const sel = (name: string) => ({ src: `/media/selects/${name}-1600.webp`, srcSet: `/media/selects/${name}-800.webp 800w, /media/selects/${name}-1600.webp 1600w` });

const stories: Record<StoryKey, Story> = {
  weddings: {
    tone: 'wedding',
    eyebrow: 'Weddings · Minneapolis & the Twin Cities',
    headline: ['Love, at', 'full volume.'],
    lede: 'One accountable DJ and emcee for the whole night. Planned to the minute, played by feel.',
    hero: { ...w('wedding-dj-smile', [768, 1280, 1600]), alt: 'DJ YS smiling behind the decks at a wedding reception' },
    cta: 'Check your date',
    eventType: 'Wedding',
    intro: { label: 'The story', title: 'The moments are planned. The energy is read live.', body: 'Jordan brings the same attention to your first dance that he brings to a building full of people. You share the must-plays, the do-not-plays and the people who matter; the night takes its shape from there.' },
    timeline: { label: 'The night', title: 'From the first note to the last dance.', steps: [
      ['Ceremony', 'Clean sound, quiet cues', 'Processional, vows and recessional timed with your officiant and planner so nothing is left to chance.'],
      ['Cocktail hour', 'Warm, conversational', 'A background set that lets guests find each other, with the room gently building toward dinner.'],
      ['Reception', 'Names, toasts, first dance', 'Grand entrance, microphone moments and every dance announced with calm, practiced emcee work.'],
      ['Dance floor', 'Read the room, then lift it', 'Requests, generations and energy balanced live until the final song lands.'],
    ] },
    gallery: [
      { ...sel('wedding-dj-white-shirt'), alt: 'DJ YS mixing at a wedding reception in a white shirt and hat' },
      { ...sel('wedding-guest-sign'), alt: 'A bride holding a lit Mr. and Mrs. sign beside the DJ booth' },
      { ...sel('wedding-couple-with-dj'), alt: 'A wedding couple posing with DJ YS at the booth' },
      { ...w('wedding-first-dance', [480, 768, 1280]), alt: 'Newlyweds sharing their first dance under warm light' },
      { ...w('wedding-dance-floor', [480, 768, 1280]), alt: 'Wedding guests filling the dance floor' },
      { ...w('wedding-dj-prep', [480, 768, 1280]), alt: 'DJ YS preparing equipment before a wedding reception' },
    ],
    promises: { label: 'Why couples book', title: 'Personality. Professionalism. Peace of mind.', items: [
      ['One accountable DJ', 'You work directly with Jordan from first call to final song. No handoffs.'],
      ['Planning built around your room', 'Cue sheets, pronunciations and venue needs are settled well before the day.'],
      ['Personal availability review', 'Every inquiry is reviewed by hand. Your date is confirmed only in writing.'],
    ] },
    packages: { label: 'Coverage', title: 'Choose how much of the day to carry.', items: [
      ['Reception', 'The dance-floor night', ['DJ and emcee', 'Premium sound', 'Planning call and cue sheet']],
      ['Ceremony + Reception', 'One team, whole day', ['Ceremony sound and music', 'Cocktail hour set', 'Reception emcee and DJ']],
      ['Full Production', 'Lighting and atmosphere', ['Dance-floor lighting', 'Uplighting options', 'Coordinated with planner and venue']],
    ] },
    faq: [
      ['Does an inquiry reserve my date?', 'No. Jordan reviews availability and fit first. Your date is held only after a written agreement.'],
      ['Can we choose our own songs?', 'Yes. Share must-plays and do-not-plays, and leave room for the dance floor to guide the rest.'],
      ['Do you work with planners and venues?', 'Yes. Bring your planner, venue and vendors into the conversation early so timing stays aligned.'],
      ['Do you travel outside the Twin Cities?', 'Yes, by arrangement. Include the venue location in your inquiry.'],
    ],
    formTitle: 'Tell us what you are planning.',
    formBody: 'Share your date, venue and guest count. Leave unknowns open. Jordan replies personally.',
  },
  'private-parties': {
    tone: 'private',
    eyebrow: 'Private celebrations · Twin Cities',
    headline: ['Bring your', 'people together.'],
    lede: 'Birthdays, milestones and family celebrations, scored to the people in the room.',
    hero: { ...w('private-gala', [768, 1280, 1600]), alt: 'DJ YS at the decks during a private evening celebration' },
    cta: 'Check your date',
    eventType: 'Private event',
    intro: { label: 'The idea', title: 'A room that feels like your people.', body: 'Every party starts with the host, the occasion and the crowd. Tell Jordan who is coming and how you want it to feel, and the music follows.' },
    timeline: { label: 'The evening', title: 'A night with a shape.', steps: [
      ['Arrival', 'Easy and welcoming', 'Music that sets the tone while guests settle in and find a drink.'],
      ['Moments', 'Toasts and surprises', 'Microphone, cake, speeches and surprises timed cleanly with the host.'],
      ['Build', 'Bring the room up', 'Energy rises as the crowd warms, across ages and tastes.'],
      ['Peak', 'The floor is yours', 'Your crowd, your songs, played at the right moment until the last track.'],
    ] },
    gallery: [
      { ...w('private-gala', [480, 768, 1280]), alt: 'A private gala dance floor lit in warm color' },
      { src: '/media/archive/ys-private-event.webp', alt: 'DJ YS performing at a private event' },
      { ...w('nightclub-decks-crowd', [480, 768, 1280]), alt: 'DJ YS at the decks facing a crowd with hands up' },
      { src: '/media/archive/ys-packed-room.webp', alt: 'A packed room celebrating together' },
      { ...w('performance-teal', [480, 768, 1280]), alt: 'DJ YS performing under teal stage lighting' },
      { ...sel('nightlife-booth-portrait'), alt: 'DJ YS in the booth under club lighting' },
    ],
    promises: { label: 'What you get', title: 'Personal, prepared and never generic.', items: [
      ['A plan for your guests', 'Age ranges, favorites and no-play songs shape the set before the night begins.'],
      ['Live emcee when you want it', 'Toasts, introductions and announcements, or music only. Your call.'],
      ['Sound and light that fit', 'Equipment sized to your space, from living rooms to banquet halls.'],
    ] },
    packages: { label: 'Coverage', title: 'Sized to your celebration.', items: [
      ['Intimate', 'Under 75 guests', ['DJ and sound', 'Playlist planning call']],
      ['Signature', '75 to 200 guests', ['DJ and emcee', 'Dance-floor lighting', 'Timeline support']],
      ['Landmark', 'Milestone events', ['Full production', 'Custom run of show', 'Multi-room coordination']],
    ] },
    faq: [
      ['What kinds of events do you play?', 'Birthdays, anniversaries, graduations, family reunions and any celebration worth dressing up for.'],
      ['How far ahead should I inquire?', 'As early as you can. Weekends fill, but ask about shorter notice.'],
      ['Can I share a playlist?', 'Yes. Playlists, must-plays and do-not-plays are all welcome.'],
      ['Does the form hold my date?', 'No. It starts a conversation. Availability and scope are confirmed separately.'],
    ],
    formTitle: 'Tell us what you are celebrating.',
    formBody: 'Occasion, date, city and rough guest count is plenty to start.',
  },
  proms: {
    tone: 'prom',
    eyebrow: 'Proms & school dances · Minnesota',
    headline: ['Give prom a night', 'worth remembering.'],
    lede: 'School-ready DJ, emcee and lighting that keeps students dancing and coordinators calm.',
    hero: { ...w('live-crowd-wide', [768, 1280, 1600]), alt: 'A crowd of dancers with hands raised under stage lighting' },
    cta: 'Check your date',
    eventType: 'Prom / School dance',
    intro: { label: 'The night', title: 'Built for students. Trusted by staff.', body: 'The best prom feels effortless to students and invisible to the adults who planned it. Clear communication with your committee keeps it that way.' },
    timeline: { label: 'The schedule', title: 'From doors to last dance.', steps: [
      ['Doors', 'Welcoming energy', 'Upbeat, clean music as students arrive and photos happen.'],
      ['Moments', 'Court and announcements', 'Coronation, awards and staff announcements handled on the microphone.'],
      ['Peak', 'Everyone on the floor', 'Today\'s hits and singalong classics, paced to keep the floor full.'],
      ['Last dance', 'End on a high', 'A planned final song and a smooth close for chaperones.'],
    ] },
    gallery: [
      { ...w('live-crowd-wide', [480, 768, 1280]), alt: 'A crowd dancing with hands raised under stage lights' },
      { ...w('performance-teal', [480, 768, 1280]), alt: 'DJ YS performing under teal stage lighting' },
      { src: '/media/archive/ys-purple-stage.webp', alt: 'A purple-lit stage with DJ YS at the controller' },
      { ...sel('live-blue-booth'), alt: 'DJ YS in a blue-lit booth with lights behind' },
      { ...w('nightclub-decks-crowd', [480, 768, 1280]), alt: 'DJ YS at the decks facing an engaged crowd' },
      { ...sel('live-dj-dark'), alt: 'DJ YS in headphones mixing in low light' },
    ],
    promises: { label: 'For committees', title: 'Easy to plan with. Easy to approve.', items: [
      ['One point of contact', 'Jordan works directly with your advisor or committee lead.'],
      ['Clear event brief', 'Date, venue, headcount and timetable shared up front.'],
      ['Lighting and sound included', 'Dance-floor lighting and audio sized to your gym, ballroom or hall.'],
    ] },
    policy: { label: 'Safety and music policy', title: 'Clean, school-appropriate and on your terms.', items: [
      ['Music', 'Radio-edit and school-appropriate versions only. Your guidelines come first, and you can approve a do-not-play list before the night.'],
      ['Requests', 'Student requests are welcome and reviewed against your content rules before they play.'],
      ['Safety', 'Cables, trusses and power are managed to venue rules. Staff and chaperones can reach the DJ for any announcement at any time.'],
      ['Approvals', 'Venue rules, insurance requests and load-in windows are shared for review before scope is agreed.'],
    ] },
    packages: { label: 'Coverage', title: 'Pick what your night needs.', items: [
      ['DJ + Sound', 'The essentials', ['Edited music', 'Sound for your space', 'Planning call']],
      ['DJ + Emcee', 'Add the program', ['Court and awards', 'Announcements', 'Timeline support']],
      ['Full Experience', 'Lights and atmosphere', ['Dance-floor lighting', 'Custom intro or visuals', 'Venue coordination']],
    ] },
    faq: [
      ['Do you play clean versions?', 'Yes. Music follows your school policy and can be reviewed before the night.'],
      ['Can students make requests?', 'Yes, within your content guidelines.'],
      ['Do you need a venue walkthrough?', 'We ask for load-in, power and sound-limit details. A walkthrough is optional.'],
      ['Does the form hold the date?', 'No. It starts the review. Services are confirmed separately in writing.'],
    ],
    formTitle: 'Start the prom inquiry.',
    formBody: 'Share your school, date, venue and expected attendance.',
  },
};

function Photo({ photo, className, priority }: { photo: Photo; className?: string; priority?: boolean }) {
  return /* eslint-disable-next-line @next/next/no-img-element */ <img className={className} src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 820px) 100vw, 50vw" alt={photo.alt} loading={priority ? 'eager' : 'lazy'} decoding="async" fetchPriority={priority ? 'high' : undefined} />;
}

export function EventStory({ routeKey }: { routeKey: StoryKey }) {
  const s = stories[routeKey];
  return <main id="main" className={`es es-${s.tone}`}>
    <EventStoryMotion />
    <section className="es-hero" aria-labelledby="es-title">
      <Photo photo={s.hero} className="es-hero-img" priority />
      <div className="es-scrim" aria-hidden="true" />
      <div className="es-hero-copy">
        <p className="es-eyebrow">{s.eyebrow}</p>
        <h1 id="es-title">{s.headline[0]} <em>{s.headline[1]}</em></h1>
        <p className="es-lede">{s.lede}</p>
        <Link className="es-btn" href="#availability">{s.cta}<ArrowDownRight aria-hidden="true" /></Link>
      </div>
    </section>

    <section className="es-feature" data-reveal>
      <Photo photo={s.gallery[1]} className="es-feature-img" />
      <div className="es-scrim" aria-hidden="true" />
      <div className="es-feature-copy">
        <p className="es-label">{s.intro.label}</p>
        <h2>{s.intro.title}</h2>
        <p>{s.intro.body}</p>
      </div>
    </section>

    <section className="es-section" aria-labelledby="es-tl" data-reveal>
      <p className="es-label">{s.timeline.label}</p>
      <h2 id="es-tl">{s.timeline.title}</h2>
      <ol className="es-timeline">{s.timeline.steps.map(([a, b, c], i) => <li key={a}><span>{String(i + 1).padStart(2, '0')}</span><h3>{a}</h3><strong>{b}</strong><p>{c}</p></li>)}</ol>
    </section>

    <section className="es-gallery" aria-label="Photo gallery" data-reveal>
      {s.gallery.filter((_, i) => i !== 1).concat(s.gallery[1]).map((p, i) => <figure key={p.src} className={`es-g${i}`}><Photo photo={p} /></figure>)}
    </section>

    <section className="es-section" aria-labelledby="es-pr" data-reveal>
      <p className="es-label">{s.promises.label}</p>
      <h2 id="es-pr">{s.promises.title}</h2>
      <div className="es-cards">{s.promises.items.map(([a, b]) => <article key={a}><h3>{a}</h3><p>{b}</p></article>)}</div>
    </section>

    {s.policy && <section className="es-section es-policy" aria-labelledby="es-pol" data-reveal>
      <p className="es-label">{s.policy.label}</p>
      <h2 id="es-pol">{s.policy.title}</h2>
      <dl>{s.policy.items.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    </section>}

    <section className="es-section" aria-labelledby="es-pk" data-reveal>
      <p className="es-label">{s.packages.label}</p>
      <h2 id="es-pk">{s.packages.title}</h2>
      <div className="es-cards es-packages">{s.packages.items.map(([a, b, list]) => <article key={a}><h3>{a}</h3><strong>{b}</strong><ul>{list.map((l) => <li key={l}>{l}</li>)}</ul><Link href="#availability">Ask about {a}<ArrowUpRight aria-hidden="true" /></Link></article>)}</div>
      <p className="es-note">Pricing is quoted per event after availability review.</p>
    </section>

    <section className="es-section es-faq" aria-labelledby="es-faq" data-reveal>
      <p className="es-label">Questions</p>
      <h2 id="es-faq">Good to know.</h2>
      {s.faq.map(([q, a]) => <details key={q}><summary>{q}<ChevronDown aria-hidden="true" /></summary><p>{a}</p></details>)}
    </section>

    <section className="es-band" id="availability" data-reveal>
      <div className="es-band-copy"><h2>{s.formTitle}</h2><p>{s.formBody}</p></div>
      <AvailabilityForm initialEventType={s.eventType} />
    </section>
  </main>;
}
