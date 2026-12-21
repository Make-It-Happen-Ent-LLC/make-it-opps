"use client";

import { useRef, useState, type ReactNode } from "react";
import styles from "./sports-film.module.css";
import { ShaderField } from "@/app/components/ShaderField";
import { ArrowMark } from "@/app/components/ArrowMark";

const root = "/media/review/djys/sports/";
const edits = [
  { title: "Game night", image: "IMG_5056.jpeg", alt: "Jordan Townsend in a green Wild cap with the packed arena behind him" },
  { title: "Rink lights", image: "IMG_5054.jpeg", alt: "Light spreads across the ice with the DJ YS mark beside the rink" },
  { title: "The crowd", image: "IMG_5058.jpeg", alt: "Jordan by the arena railing as the crowd fills the stands" },
  { title: "The arena", image: "IMG_5053.jpeg", alt: "A wide shot of the rink and spectators with a dark bronze DJ YS mark" },
  { title: "From the rail", image: "IMG_5055.jpeg", alt: "Jordan gestures to camera above the hockey rink, beside a bronze DJ YS mark" },
  { title: "The crowd behind the booth", image: "IMG_5060.jpeg", alt: "An arena portrait of Jordan beside the stacked DJ YS wordmark" },
  { title: "In the stands", image: "IMG_5059.jpeg", alt: "Jordan greets the camera at the arena railing" },
  { title: "Before the cue", image: "IMG_5057.jpeg", alt: "The rink from above the stands with the DJ YS mark to the left" },
  { title: "Arena title frame", image: "IMG_5046.jpeg", alt: "Jordan in the arena beside a gold emblem and the DJ YS title" },
  { title: "Gold title plate", image: "IMG_5047.jpeg", alt: "Arena rink and stands in a gold title treatment" },
  { title: "Jordan", image: "IMG_5048-subject.jpeg", alt: "Jordan in a green Wild cap on a white background" },
] as const;
export function SportsFilm({booking}: {booking:ReactNode}) {
  const [index, setIndex] = useState(0);
  const [sequence, setSequence] = useState(false);
  const [full, setFull] = useState(false);
  const frame = edits[index];
  const inquiry = useRef<HTMLDetailsElement>(null);
  const focusTarget = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);
  function openInquiry(){
    if(!inquiry.current)return;
    inquiry.current.open=true;
    setOpened(true);
    window.requestAnimationFrame(()=>{
      const target=focusTarget.current;
      if(!target)return;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:"start", behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    });
  }
  return <section aria-labelledby="sports-title" className={styles.section}>
    <h1 id="sports-title" className={styles.sr}>DJ YS / Sports &amp; Arena</h1>
    <figure className={styles.frame} data-full={full || undefined} data-portrait={index === edits.length - 1 || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={frame.image} src={root + frame.image} alt={frame.alt} width={index === edits.length - 1 ? 1536 : 2048} height={index === edits.length - 1 ? 864 : 1152} fetchPriority={index === 0 ? "high" : undefined} />
      <ShaderField tone="arena"/>
    </figure>
    <div className={styles.ctaBar}>
      <button type="button" className={styles.markCta} onClick={openInquiry} aria-expanded={opened} aria-controls="sports-inquiry-form" aria-label="Ask about a sports event">
        <span className={styles.markDisc}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/ys-monogram-gold-trim.webp" alt="" width={602} height={900} />
        </span>
        <span>Talk game day <ArrowMark /></span>
      </button>
    </div>
    <div className={styles.track} aria-label="Game night sequence">
      <button type="button" onClick={()=>setIndex(i=>(i+edits.length-1)%edits.length)} aria-label="Previous photo">←</button>
      <p aria-live="polite"><span>{String(index+1).padStart(2,"0")} / {String(edits.length).padStart(2,"0")}</span> {frame.title}</p>
      <button type="button" onClick={()=>setIndex(i=>(i+1)%edits.length)} aria-label="Next photo">→</button>
      <button type="button" className={styles.full} aria-pressed={full} onClick={()=>setFull(v=>!v)}>{full?"Fill screen":"Full frame"}</button>
      <button className={styles.show} type="button" aria-expanded={sequence} aria-controls="game-night-frames" onClick={()=>setSequence(v=>!v)}>{sequence?"Hide frames":"All frames"}</button>
    </div>
    {sequence && <div id="game-night-frames" className={styles.frames} aria-label="Select a game night frame">
      {edits.map((edit,i)=><button key={edit.image} type="button" aria-pressed={i===index} aria-label={edit.title} onClick={()=>setIndex(i)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={root+edit.image} alt="" loading="lazy" width={230} height={129}/><span>{edit.title}</span>
      </button>)}
    </div>}
    <details id="sports-inquiry" ref={inquiry} className={styles.inquiry} onToggle={event=>setOpened(event.currentTarget.open)}>
      <summary>Request a game date <span aria-hidden="true"><ArrowMark direction="down" /></span></summary>
      <div id="sports-inquiry-form" ref={focusTarget} tabIndex={-1} className={styles.inquiryBody} aria-label="Sports event inquiry" role="region">{booking}</div>
    </details>
  </section>;
}

