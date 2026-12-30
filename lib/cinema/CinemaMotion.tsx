"use client";

import { useEffect, useRef, useState } from "react";
import s from "./CinemaMotion.module.css";

type Props = {
  src: string;
  poster: string;
  alt: string;
  priority?: boolean;
  position?: string;
};

export function CinemaMotion({ src, poster, alt, priority = false, position }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = video.current;
    const box = stage.current;
    if (!el || !box) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const data = (navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
    let inFrame = false, revision = 0;
    const sync = () => {
      const generation = ++revision;
      const shouldRun = inFrame && !preference.matches && !data?.saveData && !document.hidden && !paused;
      if (!shouldRun) { el.pause(); setPlaying(false); return; }
      if (!el.getAttribute("src")) el.src = src;
      el.muted = true;
      void el.play().then(() => {
        if (generation === revision) { setPlaying(true); setLoaded(true); }
        else if (paused || !inFrame || preference.matches || document.hidden) el.pause();
      }).catch(() => { if (generation === revision) setPlaying(false); });
    };
    const view = new IntersectionObserver(([entry]) => { inFrame = Boolean(entry?.isIntersecting && entry.intersectionRatio > .26); sync(); }, { threshold: [0,.27,.55] });
    view.observe(box);
    preference.addEventListener("change",sync);
    document.addEventListener("visibilitychange",sync);
    return () => { revision++; view.disconnect(); preference.removeEventListener("change",sync); document.removeEventListener("visibilitychange",sync); el.pause(); };
  }, [src,paused]);
  return <div ref={stage} className={s.stage} data-playing={playing || undefined}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={poster} alt={alt} fetchPriority={priority ? "high" : undefined} loading={priority ? "eager" : "lazy"} style={{ objectPosition: position }}/>
    <video ref={video} muted loop playsInline preload="none" aria-hidden="true" disablePictureInPicture style={{ objectPosition: position }} />
    {loaded && <button type="button" className={s.motion} onClick={()=>setPaused(value=>!value)}>
      {paused ? "Resume motion" : "Pause motion"}
    </button>}
  </div>;
}
