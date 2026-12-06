'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function ArtistWorld({ showCredentialAssets = false }: { showCredentialAssets?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  useLayoutEffect(() => {
    if (paused || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width:761px)' }, context => {
      const node = root.current;
      if (!node || !context.conditions?.motion) return;
      const desktop = context.conditions.desktop;
      const timeline = gsap.timeline({ scrollTrigger: { trigger: node, start: 'top bottom', end: 'bottom top', scrub: .7 } });
      timeline.fromTo(node.querySelector('.aw-cutout'), { y: desktop ? 70 : 25, rotate: desktop ? 1.5 : 0 }, { y: desktop ? -45 : -20, rotate: desktop ? -1 : 0, ease: 'none' }, 0)
        .fromTo(node.querySelector('.aw-title-bold'), { x: desktop ? 35 : 10 }, { x: desktop ? -35 : 0, ease: 'none' }, 0)
        .fromTo(node.querySelector('.aw-title em'), { x: desktop ? -15 : 0 }, { x: desktop ? 25 : 8, ease: 'none' }, 0)
        .fromTo(node.querySelector('.aw-monogram'), { y: 45, rotate: -4 }, { y: -35, rotate: 3, ease: 'none' }, 0);
      return () => timeline.kill();
    }, root);
    return () => media.revert();
  }, [paused]);

  return <section ref={root} className="aw-artist" aria-labelledby="artist-world-title" id="artist" data-paused={paused}>
    <div className="aw-light-plate" aria-hidden="true" />
    <Image className="aw-monogram" src="/media/djys-monogram-silhouette.svg" alt="" width={646} height={884} />
    <p className="st-label aw-label"><span>(03)</span>The person behind the set</p>
    <h2 id="artist-world-title" className="aw-title" aria-label="Prepared with care. Played by instinct.">
      <span className="aw-title-bold"><span>Prepared</span><span>with care.</span></span>
      <em><span>Played by</span><span>instinct.</span></em>
    </h2>
    <figure className="aw-portrait">
      <div className="aw-cutout"><Image src="/media/artist-world/ys-gesture.webp" alt="Jordan Townsend, DJ YS, smiling and gesturing toward the camera" width={1280} height={856} sizes="(max-width:760px) 100vw, 58vw" unoptimized /></div>
      <figcaption>Jordan Townsend / DJ YS</figcaption>
    </figure>
    <div className="aw-story">
      <p>Jordan Townsend. DJ YS. Formerly DJ YoungStar. From the arena booth to your first dance, the approach stays personal: listen closely, prepare thoughtfully, and give the room something to remember.</p>
      <div className="aw-actions"><Link className="st-button" href="/booking">Check your date<ArrowUpRight aria-hidden="true" /></Link><Link className="st-text-link" href="/about">Meet Jordan<ArrowUpRight aria-hidden="true" /></Link><Link className="st-text-link" href="/music">Listen<ArrowUpRight aria-hidden="true" /></Link></div>
      {showCredentialAssets && <Link className="st-text-link aw-sources" href="/press#published-credentials-title">Published career sources<ArrowUpRight aria-hidden="true" /></Link>}
    </div>
    <button className="aw-motion" type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}{paused ? 'Enable motion' : 'Pause motion'}</button>
  </section>;
}
