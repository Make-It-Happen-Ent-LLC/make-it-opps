"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./corporate-campaign.module.css";
import { DeltaMatte } from "./delta/delta-matte";
import { ShaderField } from "@/app/components/ShaderField";
import { PublicMotion } from "@/app/components/PublicMotion";

const media = {
  redBull: "/media/upgrade/redbull-jeep.webp",
  close: "/media/rooms-preview/corporate-rem/close.jpg",
  wide: "/media/rooms-preview/corporate-rem/plane.jpg",
};
const booking = "#booking-dates";
function ArrowDown({ "aria-hidden": hidden }: { "aria-hidden": "true" }) { return <svg aria-hidden={hidden} viewBox="0 0 16 16" fill="none"><path stroke="currentColor" d="M8 2v11m-5-5 5 5 5-5"/></svg>; }
function ArrowUpRight({ "aria-hidden": hidden }: { "aria-hidden": "true" }) { return <svg aria-hidden={hidden} viewBox="0 0 16 16" fill="none"><path stroke="currentColor" d="M3 13 13 3M5 3h8v8"/></svg>; }

export function CorporateCampaign() {
  const root = useRef<HTMLDivElement>(null);
  const deltaStage = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root.current ?? undefined);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-delta-shot]").forEach((shot, index) => {
        const image = shot.querySelector("img");
        if (!image) return;
        gsap.fromTo(image, { yPercent: index ? -1.3 : 2, scale: index ? 1 : 1.065 }, {
          yPercent: index ? 1.3 : -2, scale: index ? 1 : 1.065, ease: "none",
          scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: index ? 1.4 : 1.1 },
        });
      });
    });
    return () => mm.revert();
  }, []);
  return <div ref={root} className={styles.campaign}>
    <section className={styles.opener} aria-labelledby="corporate-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.redBull} src={media.redBull} alt="Red Bull Jeep parked outside the Ordway for a brand activation" fetchPriority="high"/>
      <ShaderField tone="gold"/>
      <PublicMotion />
      <div className={styles.intro} data-reveal="">
        <p className={styles.eyebrow}>Make It Happen Entertainment <span> / </span> Corporate events</p>
        <h1 id="corporate-title">Beyond the<br/><em>ballroom.</em></h1>
        <p className={styles.deck}>DJ and emcee for brand activations, live programs, and company events.</p>
        <div className={styles.actions}><a className={styles.gold} href={booking}>Check your date <ArrowUpRight aria-hidden="true"/></a><a href="#delta">See Delta <ArrowDown aria-hidden="true"/></a></div>
      </div>
      <nav className={styles.index} aria-label="Corporate page sections"><a href="#corporate-title">01 <span>Red Bull</span></a><a href="#delta">02 <span>Delta</span></a><a href="#production">03 <span>Production</span></a><a href="#journal">04 <span>Journal</span></a></nav>
    </section>

    <section ref={deltaStage} id="delta" className={styles.delta} aria-labelledby="delta-title">
      <figure className={styles.close} data-delta-shot="close">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media.close} width={2048} height={1152} loading="lazy" alt="Jordan Townsend with his arms crossed in front of a Delta aircraft engine"/>
      </figure>
      <div className={styles.deltaCopy}><p className={styles.eyebrow}>02 / Delta</p><h2 id="delta-title">On the<br/><em>tarmac.</em></h2><a href="#production">See what we handle <ArrowDown aria-hidden="true"/></a></div>
    </section>
    <div className={styles.gradientDivider} aria-hidden="true"><DeltaMatte scope={deltaStage} /></div>
    <figure className={styles.wide}>
      <div data-delta-shot="wide">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media.wide} width={2048} height={1152} loading="lazy" alt="Full Delta Connection aircraft on the tarmac at sunset"/>
      </div>
      <figcaption><span>02 / Delta</span><span>On the tarmac</span></figcaption>
    </figure>

    <section id="production" className={styles.production} aria-labelledby="production-title">
      <div><p className={styles.eyebrow}>03 / Production</p><h2 id="production-title">Know the cues.<br/><em>Bring the energy.</em></h2><p>We work from your run of show, coordinate with production, and follow the crowd when the program gives way to the dance floor.</p><a className={styles.gold} href={booking}>Check your date <ArrowUpRight aria-hidden="true"/></a></div>
      <dl><div><dt>01 / Brand activations</dt><dd>Music built around the live audience and the product moment.</dd></div><div><dt>02 / Awards &amp; live programs</dt><dd>Walk-ons, transitions, and timing synced with your show caller.</dd></div><div><dt>03 / Company parties &amp; game shows</dt><dd>A live set that follows your guests, from the first cue to the last track.</dd></div></dl>
    </section>
    <details className={styles.fieldStills}><summary>Red Bull / From the field</summary><div>{/* eslint-disable @next/next/no-img-element */}
<figure><img src="/media/review/djys/corporate/red-bull-full.jpg" alt="Full setup in front of the Ordway" loading="lazy" /><figcaption>Full setup in front of the Ordway</figcaption></figure>
<figure><img src="/media/review/djys/corporate/red-bull-truck.jpg" alt="Red Bull vehicle detail" loading="lazy" /><figcaption>Red Bull vehicle detail</figcaption></figure>
<figure><img src="/media/review/djys/corporate/red-bull-b.jpg" alt="DJ and speaker setup" loading="lazy" /><figcaption>DJ and speaker setup</figcaption></figure>
<figure><img src="/media/review/djys/corporate/red-bull-booth.jpg" alt="DJ booth detail" loading="lazy" /><figcaption>DJ booth detail</figcaption></figure>
<figure><img src="/media/review/djys/corporate/red-bull-a.jpg" alt="Location foreground detail" loading="lazy" /><figcaption>Location foreground detail</figcaption></figure>
{/* eslint-enable @next/next/no-img-element */}</div></details>
  </div>;
}
