const experiences = [
  { title: 'Weddings & corporate', detail: 'From ceremony cues to the final dance. From remarks to the after-party.', links: [['Weddings', '/weddings'], ['Corporate events', '/corporate-events']] },
  { title: 'Artists & nightlife', detail: 'Opening sets, artist support and clubs that need a DJ who can read a room.', links: [['Artist bookings', '/live-music'], ['Nightlife', '/live']] },
  { title: 'Sports & major brands', detail: 'Live arena cues and event music shaped around a brand’s run of show.', links: [['Sports & arena', '/sports'], ['Brand events', '/corporate-events']] },
  { title: 'DJ YS', detail: 'Meet Jordan Townsend, the DJ behind the sets.', links: [['Meet Jordan', '/about'], ['Career highlights', '#career']] },
  { title: 'Make It Happen Entertainment', detail: 'The team that plans the timeline, coordinates sound setup, and brings DJ and emcee services together.', links: [['How we work', '#make-it-happen'], ['Talk to us', '#contact']] },
] as const;

export function DjysExperienceIndex() {
  return <section className="djys-experience-index mh-wrap" id="experiences" aria-labelledby="djys-experiences-title" tabIndex={-1}>
    <header><p className="mh-mono">DJ YS / Make It Happen Entertainment</p><h2 id="djys-experiences-title">One DJ. Five ways in.</h2></header>
    <ol>{experiences.map((experience,index) => <li key={experience.title}>
      <span className="mh-mono" aria-hidden="true">0{index+1}</span>
      <div><h3>{experience.title}</h3><p>{experience.detail}</p></div>
      <div className="djys-experience-links">{experience.links.map(([label,href]) => <a key={label} href={href}>{label}<span aria-hidden="true">↗</span></a>)}</div>
    </li>)}</ol>
  </section>;
}
