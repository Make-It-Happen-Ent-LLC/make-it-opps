import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const pro = (name: string) => ({ src: `/media/pro/${name}-1280.webp`, srcSet: `/media/pro/${name}-640.webp 640w, /media/pro/${name}-1280.webp 1280w` });

function Photo({ name, alt, sizes, w, h }: { name: string; alt: string; sizes: string; w: number; h: number }) {
  const p = pro(name);
  return <Image src={p.src} alt={alt} width={w} height={h} sizes={sizes} quality={75} loading="eager" />;
}

const credibility = ['CES Las Vegas', 'NAMM Anaheim', 'X Games Ventura', 'NFL Draft · Lambeau Field', 'Jersey Mike’s', 'Verizon', 'Yahoo', 'TCL', 'Hisense', 'Princess Cruises', 'Red Bull', 'AudioCu'];

const services = [
  ['01', 'Conferences + summits', 'Arrival music, speaker and award cues, and a clean handoff into the reception.'],
  ['02', 'Trade-show booths', 'Sound that draws a crowd without fighting the demo or the conversation.'],
  ['03', 'Galas + company celebrations', 'A formal program with its own pace, then a floor that feels earned.'],
  ['04', 'Product launches', 'Reveal moments, brand cues and music timed to the production run of show.'],
];

const cases: { name: string; alt: string; event: string; result: string; w: number; h: number }[] = [
  { name: 'corp-ces-tcl', alt: 'DJ YS performing at the TCL booth at CES with a laptop on a blue-lit stage', event: 'TCL · CES Las Vegas', result: 'Booth energy that held a convention-floor crowd in front of the brand.', w: 1280, h: 1706 },
  { name: 'corp-verizon', alt: 'DJ YS at the turntables in front of a colorful Verizon event backdrop', event: 'Verizon · branded event', result: 'Live mixing that kept a branded stage in motion on camera.', w: 1280, h: 1597 },
  { name: 'corp-yahoo', alt: 'DJ YS behind the decks in a yellow Yahoo shirt at a branded event', event: 'Yahoo · company event', result: 'A hosted set shaped around the room, the sponsors and the schedule.', w: 1280, h: 860 },
];

const rider = [
  ['Sound', 'Event-appropriate PA, monitors and wireless mic, scoped to the room and headcount.'],
  ['Control', 'Pro DJ controller or turntable setup with backup playback and tested transitions.'],
  ['Production', 'Written cues for speakers, awards and sponsor moments, aligned with your AV lead.'],
  ['Logistics', 'Load-in, power, sightlines and curfew confirmed in the brief before any scope is agreed.'],
];

export function CorporateShowcase() {
  return <div className="pro-corp">
    <section className="pro-strip" aria-label="Brands and events DJ YS has worked">
      <p>Documented brand + event work</p>
      <ul>{credibility.map((c) => <li key={c}>{c}</li>)}</ul>
      <small>Past-work examples, not endorsements.</small>
    </section>

    <section className="pro-block" aria-labelledby="pro-services">
      <header data-reveal><p className="pro-eyebrow">What we run</p><h2 id="pro-services">Built for the programs<br /><em>companies actually produce.</em></h2></header>
      <div className="pro-services">{services.map(([n, t, b], i) => <article key={n} data-reveal style={{ transitionDelay: `${i * 70}ms` }}><span>{n}</span><h3>{t}</h3><p>{b}</p></article>)}</div>
    </section>

    <section className="pro-block pro-block-light" aria-labelledby="pro-cases">
      <header data-reveal><p className="pro-eyebrow">Selected work</p><h2 id="pro-cases">On the floor<br /><em>with real brands.</em></h2></header>
      <div className="pro-cases">{cases.map((c, i) => <article key={c.name} data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
        <div className="pro-case-img"><Photo name={c.name} alt={c.alt} w={c.w} h={c.h} sizes="(max-width: 820px) 92vw, 30vw" /></div>
        <p className="pro-case-event">{c.event}</p><p className="pro-case-result">{c.result}</p>
      </article>)}</div>
    </section>

    <section className="pro-block pro-rider" aria-labelledby="pro-rider">
      <header data-reveal><p className="pro-eyebrow">AV + tech rider</p><h2 id="pro-rider">Your production team<br /><em>gets answers up front.</em></h2></header>
      <dl>{rider.map(([k, v], i) => <div key={k} data-reveal style={{ transitionDelay: `${i * 60}ms` }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="pro-note" data-reveal>Exact equipment and requirements are confirmed per event after you send a brief.</p>
    </section>
  </div>;
}

const setTypes = [
  ['Club + nightlife', 'Peak-hour sets that read the floor and keep it moving.'],
  ['Festival + stage', 'Entrances, hand-offs and microphone moments inside a bigger production.'],
  ['Artist support', 'Opening and supporting sets built around the headliner and the room.'],
  ['Arena + sports', 'Crowd cues, timeouts and big-room moments with the production team.'],
];

const venues = ['First Avenue', 'Soundset', 'The Palace Theatre', 'Minnesota Wild · Grand Casino Arena', 'X Games Ventura', 'Frozen Fest'];

const gallery: { name: string; alt: string; w: number; h: number; cls: string }[] = [
  { name: 'live-soundset', alt: 'DJ YS on the microphone beside a live outdoor festival audience', w: 1280, h: 841, cls: 'g-wide' },
  { name: 'live-blue-booth', alt: 'DJ YS in a purple-lit booth performing on controllers', w: 1280, h: 1706, cls: 'g-tall' },
  { name: 'live-stage-screen', alt: 'DJ YS on a large stage screen as the official DJ of the Wild', w: 1280, h: 960, cls: 'g-sq' },
  { name: 'live-mic', alt: 'DJ YS on the microphone over the decks', w: 1280, h: 1706, cls: 'g-tall' },
  { name: 'live-club', alt: 'Packed nightclub crowd with DJ YS at the decks in the foreground', w: 1280, h: 2275, cls: 'g-tall' },
  { name: 'live-nightlife', alt: 'DJ YS smiling with hands on his cap at the booth', w: 1280, h: 1990, cls: 'g-tall' },
];

export function LiveShowcase() {
  return <div className="pro-live">
    <section className="pro-block" aria-labelledby="pro-sets">
      <header data-reveal><p className="pro-eyebrow">Set types</p><h2 id="pro-sets">One instinct.<br /><em>Four kinds of night.</em></h2></header>
      <div className="pro-services">{setTypes.map(([t, b], i) => <article key={t} data-reveal style={{ transitionDelay: `${i * 70}ms` }}><span>{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{b}</p></article>)}</div>
    </section>

    <section className="pro-strip pro-strip-live" aria-label="Venues and festivals">
      <p>Rooms + stages</p>
      <ul>{venues.map((v) => <li key={v}>{v}</li>)}</ul>
    </section>

    <section className="pro-block" aria-labelledby="pro-gallery">
      <header data-reveal><p className="pro-eyebrow">From the room</p><h2 id="pro-gallery">Real nights.<br /><em>Real crowds.</em></h2></header>
      <div className="pro-gallery">{gallery.map((g, i) => <figure key={g.name} className={g.cls} data-reveal style={{ transitionDelay: `${(i % 3) * 70}ms` }}><Photo name={g.name} alt={g.alt} w={g.w} h={g.h} sizes="(max-width: 820px) 92vw, 32vw" /></figure>)}</div>
    </section>

    <section className="pro-cta" data-reveal aria-labelledby="pro-live-cta">
      <p className="pro-eyebrow">Talent + live booking</p>
      <h2 id="pro-live-cta">Put DJ YS in the room.</h2>
      <Link href="/booking?event=live">Plan your event<ArrowRight aria-hidden="true" /></Link>
    </section>
  </div>;
}
