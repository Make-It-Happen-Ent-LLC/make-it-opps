/* eslint-disable @next/next/no-html-link-for-pages -- public journeys use full-document navigation. */
import { ArrowUpRight } from 'lucide-react';
import styles from './DjysExperienceIndex.module.css';

const experiences = [
  { title: 'Weddings & corporate', kicker: '01 / The people you bring together', heading: 'Make it their night.', image: 'wedding-first-dance', alt: 'Newlyweds on the dance floor during their first dance', position: '50% 48%', detail: 'From the first cue to the last dance. Music, emceeing and a plan your venue and planner can actually use.', links: [['Weddings', '/weddings'], ['Corporate events', '/corporate-events']] },
  { title: 'Artists & nightlife', kicker: '02 / When the lights go down', heading: 'Read the floor.', image: 'nightclub-decks-crowd', alt: 'A live crowd beyond the turntables under purple club lights', position: '50% 52%', detail: 'Opening sets, support for artists and late rooms that don’t follow a script.', links: [['Artist bookings', '/live-music'], ['Nightlife', '/live']] },
  { title: 'Sports & major brands', kicker: '03 / Moments at full volume', heading: 'Move the whole room.', image: 'sports-frozen-fest', alt: 'A live sports event with guests gathered around the performance', position: '50% 48%', detail: 'Music that lands on the right cue, whether it’s a game night or the one moment your brand needs everyone to remember.', links: [['Sports & arena', '/sports'], ['Brand events', '/corporate-events']] },
  { title: 'DJ YS', kicker: '04 / The person behind the decks', heading: 'I’m Jordan.', image: 'artist-smile', alt: 'Jordan Townsend, DJ YS, smiling during a performance', position: '50% 38%', detail: 'I grew up as DJ YoungStar. The name changed; the fun part is still figuring out what makes a room come alive.', links: [['Meet Jordan', '/about'], ['Career highlights', '#career']] },
  { title: 'Make It Happen Entertainment', kicker: '05 / The crew behind the night', heading: 'The plan behind the party.', image: 'corporate-ces-wide', alt: 'A live production setup for a corporate event', position: '50% 48%', detail: 'The company behind weddings, corporate events and school dances. One point of contact from the timeline to the final cue.', links: [['Meet the company', '/make-it-happen'], ['How we work', '#make-it-happen']] },
] as const;

export function DjysExperienceIndex() {
  return <section className={styles.index} id="experiences" aria-labelledby="djys-experiences-title" tabIndex={-1}>
    <header className={styles.heading}><p>DJ YS / THE EXPERIENCE INDEX</p><h2 id="djys-experiences-title">Different rooms.<br/><em>Different rules.</em></h2><span>Pick yours.</span></header>
    <ol className={styles.chapters}>{experiences.map(experience => <li className={styles.chapter} key={experience.title}>
      <figure className={styles.frame}>
        {/* These are already-responsive, optimized real event images. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/media/redesign/${experience.image}-768.webp`} srcSet={[480,768,1280].map(w=>`/media/redesign/${experience.image}-${w}.webp ${w}w`).join(', ')} sizes="(max-width: 680px) 95vw, (max-width: 1000px) 58vw, 690px" width={1280} height={850} alt={experience.alt} style={{objectPosition:experience.position}} loading="lazy" decoding="async"/>
      </figure>
      <div className={styles.copy}><p className={styles.kicker}>{experience.kicker}</p><h3>{experience.heading}</h3><p className={styles.category}>{experience.title}</p><p className={styles.detail}>{experience.detail}</p>
        <div className={styles.links}>{experience.links.map(([label,href]) => <a key={label} href={href}>{label}<ArrowUpRight aria-hidden="true"/></a>)}</div>
      </div>
    </li>)}</ol>
  </section>;
}
