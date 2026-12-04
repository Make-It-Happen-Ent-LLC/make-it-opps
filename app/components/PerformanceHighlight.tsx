import styles from './PerformanceHighlight.module.css';

const highlights = {
  sports: {
    label: 'DJ YS / SPORTS & ARENAS',
    title: 'Inside the arena.',
    description: 'DJ YS behind the decks, with the energy of the building around him.',
    src: '/media/highlights/djys-arena-promo.mp4',
    poster: '/media/arena-hero-poster.jpg',
    duration: '0:28',
  },
  'corporate-events': {
    label: 'MAKE IT HAPPEN / BRAND EVENTS',
    title: 'The TCL activation.',
    description: 'A look inside the blue-lit TCL exhibition booth and the live DJ setup.',
    src: '/media/highlights/djys-tcl-activation.mp4',
    poster: '/media/redesign/corporate-ces-wide-1280.webp',
    duration: '0:13',
  },
} as const;

export function PerformanceHighlight({ route }: { route: keyof typeof highlights }) {
  const clip = highlights[route];
  return (
    <section className={styles.section} aria-labelledby="performance-highlight-title" data-media-slot={route + '-supplied-highlight'}>
      <header className={styles.header}>
        <p>{clip.label} / FILM</p>
        <h2 id="performance-highlight-title">{clip.title}</h2>
        <span>{clip.description}</span>
      </header>
      <figure className={styles.figure}>
        <video controls playsInline preload="none" poster={clip.poster} aria-label={clip.title} data-video-source={clip.src}>
          <source src={clip.src} type="video/mp4" />
          Your browser does not support embedded video. <a href={clip.src}>Open the film.</a>
        </video>
        <figcaption><span>DJ YS / EVENT FOOTAGE</span><span>{clip.duration}</span></figcaption>
      </figure>
    </section>
  );
}
