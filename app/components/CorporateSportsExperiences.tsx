import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { ExperienceLinks } from './ExperienceLinks';
import { MIHServicesReviews } from './MIHServicesReviews';
import styles from './corporate-sports-experiences.module.css';

const routes = {
  'corporate-events': {
    image: '/media/redesign/corporate-ces-wide-1280.webp', mobile: '/media/redesign/corporate-ces-portrait-768.webp',
    alt: 'DJ YS performing at the AudioCu booth at CES Las Vegas',
    label: 'Make It Happen Entertainment / Corporate', headline: <>Hit every cue.<br/><em>Move the room.</em></>,
    intro: 'DJ and emcee support for Twin Cities galas, company events and brand activations. The program stays on time; the room still feels alive.',
    credit: '01 / AudioCu booth · CES Las Vegas', href: '/booking?event=corporate', cta: 'Send an event brief',
    detail: 'Production briefs', feature: 'A brand activation, from the booth.', film: '/media/highlights/djys-tcl-activation.mp4', poster: '/media/highlights/djys-tcl-activation-poster.jpg',
    featureCopy: 'A closer look at DJ YS working behind the decks during the TCL activation.',
    second: 'What are you producing?',
    steps: [
      ['Company celebration or gala', 'Map doors, dinner, awards and the moment the dance floor opens. Share the run of show and flag who calls each handoff.', 'DJ and emcee coverage'],
      ['Activation or reception', 'Set the tone for each part of the event. Share sponsor moments, volume requirements and where music should make space for conversation.', 'Sound and sponsor cues'],
      ['Planner handoff', 'Send your date, venue, audience size, production contact and decision deadline. We can shape the brief before you finalize the program.', 'One point of contact']
    ],
    end: 'Show us the run of show.',
  },
  sports: {
    image: '/media/arena-hero-poster.jpg', mobile: '/media/selected/arena-jersey-20.jpeg',
    alt: 'DJ YS overlooking an ice arena',
    label: 'DJ YS / Sports & arena', headline: <>A whole building.<br/><em>One next record.</em></>,
    intro: 'Arena and live sports DJ work that follows the game, the production team and the crowd in real time.',
    credit: '02 / Arena performance · DJ YS', href: '/booking?event=sports', cta: 'Discuss a sports event',
    detail: 'Game-night cues', feature: 'Inside the arena.', film: '/media/highlights/djys-arena-promo.mp4', poster: '/media/highlights/djys-arena-promo-poster.jpg',
    featureCopy: 'Watch the arena performance. Jordan describes starting with the Minnesota Wild in 2020 in his Stadium DJ of the Week interview.',
    second: 'From doors to final buzzer.',
    steps: [
      ['Doors open', 'Build a warm-up pace around arrivals, team entrances and the house production plan.', 'Preshow'],
      ['The game takes over', 'Stay in sync with the cue caller and give the game room to breathe. Agree on sponsor cues and music policy before doors.', 'Live cues'],
      ['The last moment', 'Plan the postgame handoff with the production lead. Share the venue, schedule and any broadcast or playback constraints in your brief.', 'Postgame'],
    ],
    end: 'Tell us what the building needs.',
  },
} as const;

export function CorporateSportsExperiences({ routeKey }: { routeKey: keyof typeof routes }) {
  const route = routes[routeKey];
  return <main id="main" className={`${styles.page} ${routeKey === 'sports' ? styles.sports : styles.corporate}`}>
    <section className={styles.hero} aria-labelledby="service-heading" data-media-slot={`${routeKey}-hero`}>
      <picture className={styles.picture} data-service-frame={routeKey}>
        <source media="(max-width: 700px)" srcSet={route.mobile} />
        <Image alt={route.alt} src={route.image} fill fetchPriority="high" unoptimized sizes="100vw" />
      </picture>
      <div className={styles.wash} aria-hidden="true"/>
      <div className={styles.opening}>
        <p className={styles.eyebrow}>{route.label}</p>
        <h1 id="service-heading">{route.headline}</h1>
        <p className={styles.intro}>{route.intro}</p>
        <div className={styles.actions}>
          <Link className={styles.primary} href={route.href}>{route.cta}<ArrowUpRight size={17} aria-hidden="true"/></Link>
          <a className={styles.secondary} href="#production-cues">{route.detail}<ArrowDown size={16} aria-hidden="true"/></a>
        </div>
      </div>
      <p className={styles.frameCredit}>{route.credit}</p>
    </section>

    <section className={styles.chapter} id="production-cues" aria-labelledby="production-title">
      <div className={styles.chapterHead}><p className={styles.eyebrow}>01 / {route.detail}</p><h2 id="production-title">{route.second}</h2></div>
      <ol className={styles.steps}>
        {route.steps.map(([title, copy, label], index) => <li key={title}>
          <span className={styles.stepIndex}>0{index+1}</span><div><h3>{title}</h3><p>{copy}</p></div><span className={styles.stepLabel}>{label}</span>
        </li>)}
      </ol>
    </section>

    <section className={styles.film} aria-labelledby="service-film-title">
      <div><p className={styles.eyebrow}>02 / Selected work</p><h2 id="service-film-title">{route.feature}</h2><p>{route.featureCopy}</p></div>
      <video controls playsInline preload="none" poster={route.poster} aria-labelledby="service-film-title">
        <source src={route.film} type="video/mp4"/>
      </video>
    </section>
    {routeKey === 'corporate-events' && <MIHServicesReviews context="corporate" />}
    <section className={styles.close} aria-labelledby="service-next-title">
      <p className={styles.eyebrow}>03 / Enquiries</p><h2 id="service-next-title">{route.end}</h2>
      <Link className={styles.primary} href={route.href}>{route.cta}<ArrowUpRight size={17} aria-hidden="true"/></Link>
    </section>
    <ExperienceLinks routeKey={routeKey}/>
  </main>;
}

