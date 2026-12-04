import styles from './PerformanceHighlight.module.css';

import { highlights, highlightPath } from '@/lib/performance-highlights';
import Link from 'next/link';

export function PerformanceHighlight({ route }: { route: 'sports' | 'corporate-events' }) {
  const clip = highlights[route === 'sports' ? 'arena-promo' : 'tcl-activation'];
  return (
    <section className={styles.section} aria-labelledby="performance-highlight-title" data-media-slot={route + '-supplied-highlight'}>
      <header className={styles.header}>
        <p>{clip.label} / FILM</p>
        <h2 id="performance-highlight-title">{clip.title}</h2>
        <span>{clip.description}</span>
        <Link className={styles.watchLink} href={highlightPath(clip)}>Watch the film on its own page</Link>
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
