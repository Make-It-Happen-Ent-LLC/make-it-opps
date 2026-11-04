'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/** Silent ambient footage waits to play until visible and never plays off-screen. */
export function ScrollVideo({ src, mobileSrc, poster, label, captions }: { src: string; mobileSrc?: string; poster: string; label: string; captions?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video=videoRef.current;
    if (!video) return;
    const pause=()=>{if(document.hidden)video.pause()};
    document.addEventListener('visibilitychange',pause);
    return ()=>{document.removeEventListener('visibilitychange',pause);video.pause()};
  },[src]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) { pausedByVisitor.current = true; video.pause(); }
    else {
      pausedByVisitor.current = false;
      video.dataset.userPlayIntent = 'true';
      void video.play().catch(() => { pausedByVisitor.current = true; });
    }
  };

  return <>
    <video className="scroll-video" ref={videoRef} data-video-source={src} muted loop playsInline preload="none" poster={poster} aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
      {mobileSrc ? <source src={mobileSrc} type="video/mp4" media="(max-width:767px)" /> : null}
      <source src={src} type="video/mp4" />
      {captions ? <track kind="captions" src={captions} srcLang="en" label="English" /> : null}
    </video>
    <button className="scroll-video-control" type="button" onClick={toggle} aria-label={`${playing ? 'Pause' : 'Play'} ${label}`}>
      {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}<span>{playing ? 'Pause film' : 'Play film'}</span>
    </button>
  </>;
}
