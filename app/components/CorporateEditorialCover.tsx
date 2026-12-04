import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import styles from './corporate-editorial-cover.module.css';

export function CorporateEditorialCover() {
  return (
    <section className={styles.cover} aria-labelledby="service-heading" data-media-slot="corporate-events-hero">
      <div className={styles.reading}>
        <p className={styles.byline}><span>Make It Happen Entertainment</span><span>Corporate DJ + emcee</span></p>
        <div className={styles.copy}>
          <h1 id="service-heading">Hit every cue.<br/><em>Move the room.</em></h1>
          <p className={styles.lede}>DJ and emcee support for Twin Cities galas, company events and brand activations. We stay with your program and know when the room is ready to move.</p>
          <Link className={styles.primary} href="/booking?event=corporate">Send an event brief <ArrowUpRight size={17} aria-hidden="true"/></Link>
        </div>
        <a className={styles.cues} href="#production-cues"><span>01 / Production briefs</span><ArrowDown size={16} aria-hidden="true"/></a>
      </div>
      <figure className={styles.figure}>
        <picture>
          <source media="(max-width: 680px)" srcSet="/media/redesign/corporate-ces-portrait-480.webp 480w, /media/redesign/corporate-ces-portrait-768.webp 768w" sizes="100vw"/>
          <source srcSet="/media/redesign/corporate-ces-wide-768.webp 768w, /media/redesign/corporate-ces-wide-1280.webp 1280w" sizes="(max-width: 880px) 100vw, 59vw"/>
          <Image className={styles.photo} fill unoptimized
            src="/media/redesign/corporate-ces-wide-1280.webp"
            sizes="(max-width: 880px) 100vw, 59vw"
            alt="DJ YS performing at the AudioCu booth at CES Las Vegas"
            fetchPriority="high"
          />
        </picture>
        <figcaption><span>Selected work / 01</span><span>AudioCu booth · CES Las Vegas</span></figcaption>
      </figure>
    </section>
  );
}
