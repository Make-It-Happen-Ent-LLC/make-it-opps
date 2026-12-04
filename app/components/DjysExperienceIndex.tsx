import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

const experiences = [
  { title: 'Weddings & corporate', detail: 'From the first cue to the last dance, music and emcee support for the people you bring together.', links: [['Weddings', '/weddings'], ['Corporate events', '/corporate-events']] },
  { title: 'Artists & nightlife', detail: 'Opening sets, artist support, and late nights on a dance floor that sets its own pace.', links: [['Artist bookings', '/live-music'], ['Nightlife', '/live']] },
  { title: 'Sports & major brands', detail: 'Arena cues and live sets that work with a producer’s run of show.', links: [['Sports & arena', '/sports'], ['Brand events', '/corporate-events']] },
  { title: 'DJ YS', detail: 'Meet Jordan Townsend and trace the rooms that shaped his approach.', links: [['Meet Jordan', '/about'], ['Career highlights', '#career']] },
  { title: 'Make It Happen Entertainment', detail: 'The company behind the timeline, sound setup, and handoffs with your venue or planner.', links: [['Meet the company', '/make-it-happen'], ['The plan behind the party', '#make-it-happen']] },
] as const;

export function DjysExperienceIndex() {
  return <section className="djys-experience-index mh-wrap" id="experiences" aria-labelledby="djys-experiences-title" tabIndex={-1}>
    <header><p className="mh-mono">02 / THE EXPERIENCES</p><h2 id="djys-experiences-title">The room <em>changes.</em></h2></header>
    <div className="djys-experience-layout">
      <figure className="djys-index-photo">
        <Image src="/media/reference/dj-ys-arena.jpg" alt="DJ YS at the turntables with a crowd behind him" width={1284} height={1273} sizes="(max-width: 760px) 100vw, 32vw" unoptimized />
        <figcaption className="mh-mono">DJ YS · From the booth</figcaption>
      </figure>
      <ol>{experiences.map((experience,index) => <li key={experience.title}>
        <div><span className="mh-mono djys-index-numeral" aria-hidden="true">0{index+1}</span><h3>{experience.title}</h3><p>{experience.detail}</p></div>
        <div className="djys-experience-links">{experience.links.map(([label,href]) => <a key={label} href={href}>{label}<ArrowUpRight aria-hidden="true"/></a>)}</div>
      </li>)}</ol>
    </div>
  </section>;
}
