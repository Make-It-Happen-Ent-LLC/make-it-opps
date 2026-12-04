import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { DjysCareerTimeline } from './DjysCareerTimeline';
import './djys-identity-pages.css';

const services = [
  { title: 'Weddings', href: '/booking?event=wedding', detail: 'Ceremony sound, first dances, introductions and a dance floor built around your people.' },
  { title: 'Company events', href: '/booking?event=corporate', detail: 'Gala walk-ons, award cues, brand activations and the music between the big moments.' },
  { title: 'School & community events', href: '/booking?event=private', detail: 'Share the age group, audience and venue requirements so we can plan the right set.' },
] as const;

const handoffs = [
  { title: 'Your brief', detail: 'Share the date, venue and what the room needs to feel like. We confirm availability and who owns each part of the plan.' },
  { title: 'The run of show', detail: 'We mark each entrance, announcement and transition with your planner or producer, then confirm load-in, sound and microphone needs with the venue.' },
  { title: 'Showtime', detail: 'The planner cues the moments that can’t move. Jordan handles the music and mic, and reads the room between those cues.' },
] as const;

export function DjysAboutPage() {
  return <main className="dy-identity dy-identity--artist" id="main">
    <section className="dy-identity-frame dy-identity-wrap" aria-labelledby="dy-identity-about">
      <div className="dy-identity-copy">
        <p className="dy-identity-kicker">04 / THE ARTIST · DJ YS</p>
        <h1 id="dy-identity-about">Jordan<br />Townsend<span>.</span></h1>
        <p className="dy-identity-deck">I listen before I play.</p>
        <p className="dy-identity-intro">An arena and a first dance ask different things of me. I plan the cues that have to land, then read the room for the moments you couldn’t have planned.</p>
        <Link className="dy-identity-action" href="/booking">Check my date <ArrowUpRight aria-hidden="true" /></Link>
      </div>
      <figure className="dy-identity-image">
        <Image src="/media/dj-ys-portrait.jpeg" alt="Portrait of Jordan Townsend, DJ YS" fill unoptimized priority sizes="(max-width: 760px) 100vw, 50vw" />
        <figcaption>DJ YS <span>JORDAN TOWNSEND</span></figcaption>
      </figure>
    </section>
    <DjysCareerTimeline />
  </main>;
}

export function DjysCompanyPage() {
  return <main className="dy-identity dy-identity--company" id="main">
    <section className="dy-identity-frame dy-identity-wrap" aria-labelledby="dy-identity-company">
      <div className="dy-identity-copy">
        <p className="dy-identity-kicker">05 / THE COMPANY · TWIN CITIES</p>
        <h1 id="dy-identity-company">Make It<br />Happen <em>Entertainment</em></h1>
        <p className="dy-identity-deck">The team behind the night.</p>
        <p className="dy-identity-intro">DJ YS is the talent. We handle the music plan, sound and live cues with your venue or planner so you know who’s doing what before the doors open.</p>
        <a className="dy-identity-action" href="#mih-services">Find your event <ArrowRight aria-hidden="true" /></a>
      </div>
      <figure className="dy-identity-image">
        <Image src="/media/reference/turntables.jpg" alt="Turntables and a laptop set up for a DJ YS event" fill unoptimized priority sizes="(max-width: 760px) 100vw, 50vw" />
        <figcaption>MAKE IT HAPPEN <span>BEFORE THE DOORS OPEN</span></figcaption>
      </figure>
    </section>
    <section className="dy-identity-section dy-identity-wrap" id="mih-services" aria-labelledby="dy-identity-services">
      <header>
        <p className="dy-identity-kicker">01 / START HERE</p>
        <h2 id="dy-identity-services">What are you planning?</h2>
      </header>
      <ul className="dy-identity-list">
        {services.map(({ title, href, detail }) => <li key={title}>
          <h3>{title}</h3><p>{detail}</p>
          <Link href={href}>Start your brief <ArrowUpRight aria-hidden="true" /><span className="dy-identity-sr">: {title}</span></Link>
        </li>)}
      </ul>
    </section>
    <section className="dy-identity-section dy-identity-handoffs dy-identity-wrap" aria-labelledby="dy-identity-handoff">
      <header>
        <p className="dy-identity-kicker">02 / HOW WE WORK</p>
        <h2 id="dy-identity-handoff">Who handles what.</h2>
      </header>
      <ol className="dy-identity-list">{handoffs.map(({ title, detail }) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}</ol>
    </section>
  </main>;
}
