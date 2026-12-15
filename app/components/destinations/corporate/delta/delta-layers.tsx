"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeltaMatte } from "./delta-matte";
import { deltaAssets, deltaCopy, deltaSpec } from "./delta-spec";
import s from "./delta.module.css";

function Words({ text }: { text: string }) {
  return <span aria-hidden="true">{text.split(" ").map((word, index) => <span key={index}>{index > 0 && " "}<span data-word="">{word}</span></span>)}</span>;
}

function Arrow() {
  return <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8" stroke="currentColor" strokeWidth="1.4"/></svg>;
}

export function DeltaLayers() {
  const track = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLImageElement>(null);
  const jordan = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const wrap = track.current;
    const art = frame.current;
    const background = plate.current;
    const person = jordan.current;
    if (!wrap || !art || !background || !person) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(art);
    mm.add("(prefers-reduced-motion: no-preference) and (min-height: 541px)", () => {
      let active = true;
      art.dataset.motion = "loading";
      const ctx = gsap.context(() => {}, art);
      Promise.all([background.decode(), person.decode()]).then(() => {
        if (!active) return;
        ctx.add(() => {
          const { plate: a, jordan: b, title, eyebrow, actions } = deltaSpec;
          const scroll = { trigger: wrap, start: "top top", end: "bottom bottom", invalidateOnRefresh: true };
          const visual = art.querySelector<HTMLElement>("[data-delta-raster]");
          const travel = () => Math.min(1, (visual?.clientHeight ?? 640) / 640);
          const layer = (el: HTMLElement, spec: typeof a | typeof b) => gsap.fromTo(el, { ...spec.from, y: () => spec.from.y * travel() }, {
            ...spec.to, y: () => spec.to.y * travel(), ease: "none", force3D: true,
            scrollTrigger: { ...scroll, scrub: spec.scrub },
          });
          layer(background, a);
          layer(person, b);
          const intro = gsap.timeline({ defaults: { ease: "power2.out", overwrite: "auto" } });
          intro.from("[data-delta-eyebrow] [data-char]", { y: 9, opacity: 0, duration: .32, stagger: eyebrow.stagger }, 0);
          Array.from(art.querySelectorAll("[data-delta-line]")).forEach((line, i) => {
            intro.from(line.querySelectorAll("[data-word]"), { y: 12, opacity: 0, duration: .42, stagger: title.wordStagger, ease: "power3.out" }, title.delay + i * title.lineStagger);
          });
          intro.from("[data-delta-actions] [data-word]", { y: 7, opacity: 0, duration: .35, stagger: actions.stagger, ease: "power3.out" }, .37);
          art.dataset.motion = "live";
        });
      }).catch(() => { if (active) art.dataset.motion = "static"; });
      return () => { active = false; ctx.revert(); art.dataset.motion = "static"; };
    });
    return () => mm.revert();
  }, []);

  const titleText = deltaCopy.title.flat().join(" ");
  return <main className={s.page}>
    <header className={s.top}><Link href={deltaCopy.corporate} prefetch={false}>← Corporate</Link><span>DJ YS / DELTA FIELD STUDY</span></header>
    <section ref={track} className={s.track} aria-labelledby="delta-title">
      <div className={s.stage}>
        <div ref={frame} className={s.frame} data-delta-frame="" data-motion="static">
          <div className={s.visual} data-delta-raster="" role="img" aria-label="Jordan Townsend on the tarmac in front of a Delta aircraft">
            {/* eslint-disable @next/next/no-img-element */}
            <img src={deltaAssets.master} alt="" className={s.master} fetchPriority="high"/>
            <div className={s.plateEdge} aria-hidden="true" style={{backgroundImage: `url("${deltaAssets.plate}")`}}/>
            <img src={deltaAssets.plate} alt="" className={s.plate} ref={plate} data-delta-plate="" />
            <img src={deltaAssets.jordan} alt="" className={s.subject} ref={jordan} data-delta-subject="" />
            {/* eslint-enable @next/next/no-img-element */}
            <div className={s.tint} aria-hidden="true"/>
          </div>
          <div className={s.matte} data-delta-matte="" aria-hidden="true" style={{backgroundImage: `url("${deltaAssets.gradient}")`}}><DeltaMatte scope={track}/></div>
          <div className={s.eyebrowSlot}><Badge role="note" data-delta-eyebrow="" className={s.eyebrow} aria-label={deltaCopy.eyebrow} variant="outline">
            {deltaCopy.eyebrow.split("").map((letter, i) => <span data-char="" aria-hidden="true" key={i}>{letter}</span>)}
          </Badge></div>
          <h1 id="delta-title" aria-label={titleText} className={s.h1}>
            {deltaCopy.title.map((line, index) => <span key={index} data-delta-line="" aria-hidden="true">
              {line.map((word, i) => <span key={i}>{i > 0 && " "}{index === 1 ? <em data-word="">{word}</em> : <span data-word="">{word}</span>}</span>)}
            </span>)}
          </h1>
          <div className={s.actions} data-delta-actions="">
            <Button asChild><Link aria-label={deltaCopy.primary} href={deltaCopy.booking} prefetch={false}><Words text={deltaCopy.primary}/> <Arrow/></Link></Button>
            <Button variant="outline" asChild><Link className={s.secondary} aria-label={deltaCopy.secondary} href={deltaCopy.corporate} prefetch={false}><Words text={deltaCopy.secondary}/></Link></Button>
          </div>
        </div>
      </div>
    </section>
    <footer className={s.meta}><span>Field photo / Delta tarmac • Corporate</span><Link href={deltaCopy.corporate}>Back to the Corporate room</Link></footer>
  </main>;
}
