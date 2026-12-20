"use client";
import Link from "next/link";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteHeader } from "./SiteHeader";
import { CompactPublicInquiry } from "./DestinationBooking";
import { CinemaMotion } from "./CinemaMotion";
import styles from "./CinemaHome.module.css";

const cuts = [
  { no:"01", name:"Sports", title:"Game", accent:"night.", summary:"Warmups, walk-ons, and the cue that lifts the whole building.", image:"/media/arena-jersey-proof.webp", alt:"DJ YS jersey overlooking a packed arena", href:"/sports", pos:"73% 50%", style:"sports" },
  { no:"02", name:"Weddings", title:"Your people.", accent:"Your night.", summary:"From the first cue to the last dance.", image:"/media/review/djys/weddings/ceremony.jpg", alt:"Guests frame a flower-lined wedding aisle", href:"/weddings", pos:"53% 50%", style:"weddings" },
  { no:"03", name:"Corporate", title:"Beyond the", accent:"ballroom.", summary:"Sound and show cues for events built to be remembered.", image:"/media/review/djys/corporate/red-bull-full.jpg", alt:"DJ YS behind the decks on a Red Bull truck", href:"/corporate-events", pos:"61% 47%", style:"corporate" },
  { no:"04", name:"Live", title:"After", accent:"dark.", summary:"Artist support, club sets, and the seconds between records.", image:"/media/review/djys/live/01-mic-master.jpeg", alt:"DJ YS on the microphone in front of a live crowd", href:"/live", pos:"68% 50%", style:"live" },
] as const;

function Action({href,children}:{href:string;children:React.ReactNode}){
 return <a className={styles.action} href={href}>{children}<span aria-hidden="true">↗</span></a>;
}

export function CinemaHome() {
 const montage = useRef<HTMLDivElement>(null);
 useLayoutEffect(() => {
   gsap.registerPlugin(ScrollTrigger);
   const match=gsap.matchMedia(montage.current ?? undefined);
   match.add("(prefers-reduced-motion: no-preference)", ()=>{
     gsap.utils.toArray<HTMLElement>("[data-montage-cut]").forEach((section)=>{
       const film=section.querySelector<HTMLElement>("[data-montage-still]");
       if(!film)return;
       gsap.fromTo(film,{yPercent:-2.6,scale:1.08},{yPercent:2.6,scale:1.08,ease:"none",
         scrollTrigger:{trigger:section,start:"top bottom",end:"bottom top",scrub:1.15}});
     });
   });
   return ()=>match.revert();
 },[]);
 return <div className={styles.page}>
  <div className="mih-standard"><SiteHeader bookingAnchor="#start"/></div>
  <a className="skip-link" href="#main">Skip to content</a>
  <main id="main">
   <section className={styles.hero} aria-labelledby="cinema-title">
    <div className={styles.heroMedia}><CinemaMotion src="/media/arena-hero-original-720.mp4" poster="/media/arena-hero-poster.jpg" alt="Jordan Townsend at the decks overlooking the arena" priority position="64% center"/></div>
    <div className={styles.opening}>
      <p className={styles.eyebrow}><span>Minneapolis / Saint Paul</span><span>DJ &amp; emcee</span></p>
      <h1 id="cinema-title">DJ <em>YS</em><span>.</span></h1>
      <div className={styles.openingLine}><p>Every night <em>has a pulse.</em></p><Action href="#start">Tell me about yours</Action></div>
      <p className={styles.identity}>Jordan Townsend <span aria-hidden="true"> / </span> Make It Happen Entertainment</p>
    </div>
    <nav className={styles.index} aria-label="Explore the DJ YS experiences">
      {cuts.map(c=><a key={c.name} href={"#cut-"+c.no}><span>{c.no}</span>{c.name}</a>)}
    </nav>
   </section>
   <div id="experiences" ref={montage} className={styles.montage}>
    {cuts.map(c=><section id={"cut-"+c.no} key={c.no} data-tone={c.style} data-montage-cut="" className={styles.cut} aria-labelledby={"title-"+c.no}>
     <div className={styles.art} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={c.image} alt="" data-montage-still="" loading="lazy" style={{objectPosition:c.pos}}/>
     </div>
     <div className={styles.cutCopy}>
       <p className={styles.eyebrow}><span>{c.no} / {c.name}</span></p>
       <h2 id={"title-"+c.no}>{c.title} <em>{c.accent}</em></h2><p>{c.summary}</p>
       <Action href={c.href}>Explore {c.name}</Action>
     </div>
    </section>)}
   </div>
   <section className={styles.after} aria-labelledby="start-title" id="start">
    <div><p className={styles.eyebrow}>DJ YS / Minneapolis–Saint Paul</p><h2 id="start-title">What are we <em>making happen?</em></h2></div>
    <div className={styles.closeLinks}><Action href="#quick-inquiry">Start an inquiry</Action><Link href="/about">Meet Jordan <span aria-hidden="true">↗</span></Link><Link href="/blog">Read the journal <span aria-hidden="true">↗</span></Link><Link href="/music">Explore the music <span aria-hidden="true">↗</span></Link></div>
   </section>
   <CompactPublicInquiry variant="public" anchor="quick-inquiry" />
  </main>
 </div>;
}
