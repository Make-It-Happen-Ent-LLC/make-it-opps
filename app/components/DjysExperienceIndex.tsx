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
    <header><p className="mh-mono">Experiences</p><h2 id="djys-experiences-title">Find your <em>fit.</em></h2></header>
    <div className="djys-experience-layout">
      <figure className="djys-index-photo">
        <Image src="/media/arena-jersey-proof.webp" alt="Cropped proof of a DJ YS number 20 jersey overlooking a packed arena" width={1800} height={1614} sizes="(max-width: 760px) 100vw, 32vw" unoptimized />
        <figcaption className="mh-mono">DJ YS · Arena night</figcaption>
      </figure>
      <ol>{experiences.map(experience => <li key={experience.title}>
        <div><h3>{experience.title}</h3><p>{experience.detail}</p></div>
        <div className="djys-experience-links">{experience.links.map(([label,href]) => <a key={label} href={href}>{label}<ArrowUpRight aria-hidden="true"/></a>)}</div>
      </li>)}</ol>
    </div>
  </section>;
}
