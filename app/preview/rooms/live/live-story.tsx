"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "../performance-pages.module.css";

const media = "/media/review/djys/live";
const studies = [
  { file: "01-mic-subject", alt: "White-background source portrait of DJ YS holding a microphone", label: "Microphone / portrait reference", paper: true },
  { file: "02-booth-plate", alt: "The DJ equipment and the pink and green venue lighting, without a figure", label: "The booth / environment", paper: false },
  { file: "02-booth-subject", alt: "White-background source portrait of DJ YS in purple lighting", label: "The booth / portrait reference", paper: true },
  { file: "03-warm-plate", alt: "Amber light wall and the edge of a DJ controller, without a figure", label: "After dark / environment", paper: false },
  { file: "03-warm-subject", alt: "White-background source portrait of DJ YS making peace signs", label: "After dark / portrait reference", paper: true },
] as const;

function Icon({ direction }: { direction: "down" | "out" }) {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d={direction === "down" ? "M8 2v11m-5-5 5 5 5-5" : "M3 13 13 3M5 3h8v8"} stroke="currentColor"/></svg>;
}

export function LiveStory() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root.current);
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 800px)" }, ctx => {
      if (!ctx.conditions?.motion) return;
      for (const [i, scene] of gsap.utils.toArray<HTMLElement>("[data-live-scene]").entries()) {
        const image = scene.querySelector("img");
        if (!image) continue;
        const shift = ctx.conditions.wide ? 2.2 : 1.15;
        gsap.fromTo(image, { yPercent: i % 2 ? -shift : shift, scale: 1.055 }, {
          yPercent: i % 2 ? shift : -shift, scale: 1.055, ease: "none",
          scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom top", scrub: 1.25 },
        });
      }
    });
    return () => mm.revert();
  }, []);
  return <div ref={root} className={s.liveStory}>
    <section className={s.liveHero} data-live-scene="mic" aria-labelledby="live-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.micPhoto} src={`${media}/01-mic-master.jpeg`} alt="DJ YS holding a microphone beside the decks, with a crowd behind him" width={2048} height={1152} fetchPriority="high" />
      <div className={s.heroText}>
        <p className={s.kicker}>DJ YS / Live performance</p>
        <h1 id="live-title">On<br/><em>stage.</em></h1>
        <p className={s.deck}>Artist support, opening sets and late nights. The set starts with the people in front of it.</p>
        <div className={s.actions}><a className={s.gold} href="#booking-dates">Discuss a live set <Icon direction="out" /></a><a href="#from-the-booth">Go behind the decks <Icon direction="down" /></a></div>
      </div>
      <nav className={s.chapterRail} aria-label="Live chapters"><a href="#live-title">01 <span>Stage</span></a><a href="#from-the-booth">02 <span>Booth</span></a><a href="#at-the-decks">03 <span>Decks</span></a><a href="#after-dark">04 <span>After dark</span></a></nav>
    </section>

    <section id="from-the-booth" className={s.boothPlate} aria-labelledby="booth-title" data-live-scene="booth">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${media}/01-mic-plate.jpeg`} alt="Turntables in the foreground and the audience beyond the same stage" width={2048} height={1152} loading="lazy" />
      <div className={s.boothText}><p className={s.kicker}>02 / From the booth</p><h2 id="booth-title">The view<br/><em>from here.</em></h2></div>
    </section>

    <section id="at-the-decks" className={s.decks} aria-labelledby="decks-title">
      <div className={s.decksMedia} data-live-scene="decks">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${media}/02-booth-master.jpeg`} alt="DJ YS smiling as he adjusts his cap and headphones behind the decks" width={2048} height={1152} loading="lazy" />
      </div>
      <div className={s.decksText}>
        <p className={s.kicker}>03 / At the decks</p>
        <h2 id="decks-title">Read the<br/><em>crowd.</em></h2>
        <p>A good opening set leaves the next artist an audience that’s already listening. On the mic or behind the decks, the handoff matters as much as the record.</p>
      </div>
    </section>

    <section id="after-dark" className={s.afterDark} aria-labelledby="after-title" data-live-scene="warm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${media}/03-warm-master.jpeg`} alt="DJ YS making two peace signs behind the decks against an amber light wall" width={2048} height={1152} loading="lazy" />
      <div className={s.afterText}><p className={s.kicker}>04 / After dark</p><h2 id="after-title">The night<br/><em>opens up.</em></h2><p>Clubs and late sets need room to change course. Hear a full session or browse the performance archive.</p><a className={s.outline} href="/preview/rooms/music">Explore Music <Icon direction="out" /></a></div>
    </section>

    <details className={s.studies}>
      <summary><span><span className={s.kicker}>From the archive</span><strong>Stage and portrait studies</strong></span><Icon direction="down" /></summary>
      <p>See the stage plates and white-background portraits behind these three scenes.</p>
      <div className={s.studyGrid}>{studies.map(study => <figure key={study.file} data-paper={study.paper ? "true" : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${media}/${study.file}.jpeg`} alt={study.alt} width={2048} height={1152} loading="lazy" />
        <figcaption>{study.label}</figcaption>
      </figure>)}</div>
    </details>
  </div>;
}
