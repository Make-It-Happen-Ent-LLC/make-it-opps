import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import styles from './sports-editorial-cover.module.css';

export function SportsEditorialCover() {
  return <section className={styles.cover} aria-labelledby="arena-cover-title" data-media-slot="sports-hero">
    <picture className={styles.frame}>
      <source media="(max-width: 720px)" srcSet="/media/selected/arena-jersey-20.jpeg"/>
      <Image src="/media/arena-hero-poster.jpg" fill fetchPriority="high" unoptimized sizes="100vw" alt="DJ YS performing from the arena booth"/>
    </picture>
    <div className={styles.shade} aria-hidden="true"/>
    <div className={styles.rules} aria-hidden="true"/>
    <div className={styles.inside}>
      <div className={styles.story}>
        <p className={styles.kicker}>DJ YS / Sports &amp; arena</p>
        <h1 id="arena-cover-title">Play the<br/><em>building.</em></h1>
        <p className={styles.brandProof}>Official DJ for the Minnesota Wild and Minnesota Frost</p>
      </div>
      <div className={styles.rail}>
        <a className={styles.cut} href="#arena-cut"><span aria-hidden="true">01</span> Watch the arena cut <ArrowDown aria-hidden="true" size={16}/></a>
        <Link className={styles.brief} href="/booking?event=sports">Book a sports event <ArrowUpRight aria-hidden="true" size={16}/></Link>
      </div>
    </div>
  </section>;
}
