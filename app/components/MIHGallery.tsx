import Image from 'next/image';
import './mih-gallery.css';

const shots = [
  { n: 'live-stage-screen', alt: 'DJ YS on a large stage screen as the official DJ of the Wild', cap: 'Official DJ of the Wild', cls: 'wide' },
  { n: 'nightlife-kitchen-hands', alt: 'DJ YS striking a pose behind the decks in front of glowing amber panels', cap: 'Nightlife', cls: 'tall' },
  { n: 'corporate-ces-hisense', alt: 'DJ YS at a lit Hisense exhibition booth at CES', cap: 'CES Las Vegas', cls: 'tall' },
  { n: 'wedding-dj-white-shirt', alt: 'DJ YS mixing at a wedding reception in a white shirt and hat', cap: 'Weddings', cls: 'tall' },
  { n: 'corporate-fillmore-ballroom', alt: 'A packed ballroom with chandeliers seen from the DJ booth at The Fillmore', cap: 'The Fillmore', cls: 'tall' },
  { n: 'live-dj-dark', alt: 'DJ YS in headphones mixing on stage in low light', cap: 'Live', cls: 'tall' },
  { n: 'wedding-couple-with-dj', alt: 'A newly married couple posing with DJ YS in a lakeside ballroom', cap: 'Wedding night', cls: 'tall' },
  { n: 'nightlife-smile-decks', alt: 'DJ YS smiling in a hoodie while mixing in a neon-lit venue', cap: 'On the decks', cls: 'tall' },
  { n: 'sports-frozen-four', alt: 'DJ YS standing in front of the 2024 Mens Frozen Four Saint Paul banner', cap: 'Frozen Four', cls: 'tall' },
] as const;

export function MIHGallery() {
  return (
    <section id="gallery" className="mh-gallery mh-wrap" aria-labelledby="mh-gallery-title">
      <p className="mh-label"><span>(03)</span><i aria-hidden="true" />Gallery</p>
      <div className="mh-gallery-head">
        <h2 id="mh-gallery-title" className="mh-display" data-mh-reveal>The room,<br />as it happens</h2>
        <p className="mh-serif">Arenas, ballrooms, booths and dance floors.</p>
      </div>
      <ul className="mh-gallery-grid">
        {shots.map((s, i) => (
          <li key={s.n} className={`mh-gallery-item is-${s.cls}`} data-mh-reveal>
            <Image src={`/media/selects/${s.n}-1600.webp`} alt={s.alt} fill sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw" quality={75} loading={i < 3 ? 'eager' : 'lazy'} />
            <span className="mh-mono">{s.cap}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
