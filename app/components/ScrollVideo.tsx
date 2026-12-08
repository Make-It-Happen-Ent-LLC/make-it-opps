'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/** Silent ambient footage waits to play until visible and never plays off-screen. */
export function ScrollVideo({ src, mobileSrc, poster, label, captions, scrub = false }: { src: string; mobileSrc?: string; poster: string; label: string; captions?: string; scrub?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrubPlayback = useRef<'scroll' | 'play' | 'paused'>('scroll');
  const pausedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video=videoRef.current;
    if (!video) return;
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection=(navigator as Navigator & {connection?:EventTarget & {saveData?:boolean}}).connection;
    let visible=false;
    const sync=()=>{
      if(scrub){if((!visible||document.hidden)&&!video.paused){scrubPlayback.current='paused';video.pause();}return;}
      const staticMode=preference.matches||Boolean(connection?.saveData);
      if(visible&&!document.hidden&&!pausedByVisitor.current&&!staticMode)void video.play().catch(()=>{/* Keep the poster and manual control available. */});
      else video.pause();
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.25});
    observer.observe(video);
    preference.addEventListener('change',sync);connection?.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    return ()=>{observer.disconnect();preference.removeEventListener('change',sync);connection?.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);video.pause()};
  },[src,scrub]);

  useEffect(() => {
    const video=videoRef.current;
    const section=video?.parentElement;
    if(!scrub||!video||!section)return;
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection=(navigator as Navigator & {connection?:EventTarget & {saveData?:boolean}}).connection;
    let cleanup:(()=>void)|undefined;
    let generation=0;
    const sync=()=>{
      const version=++generation;
      cleanup?.();cleanup=undefined;
      if(preference.matches||connection?.saveData)return;
      const observer=new IntersectionObserver(([entry])=>{
        if(!entry.isIntersecting)return;
        observer.disconnect();
        video.preload='metadata';
        if(video.readyState===0)video.load();
        void Promise.all([import('gsap'),import('gsap/ScrollTrigger')]).then(([{gsap},{ScrollTrigger}])=>{
          if(version!==generation)return;
          gsap.registerPlugin(ScrollTrigger);
          let progress=0;
          const seek=()=>{
            if(scrubPlayback.current!=='scroll'||document.hidden||video.seeking||!Number.isFinite(video.duration)||video.duration<=0)return;
            const target=progress*Math.max(0,video.duration-.08);
            if(Math.abs(video.currentTime-target)>.045)video.currentTime=target;
          };
          const trigger=ScrollTrigger.create({
            trigger:section,start:'top 88%',end:'bottom 16%',
            onUpdate:self=>{progress=self.progress;seek();},
            onRefresh:self=>{progress=self.progress;seek();},
          });
          progress=trigger.progress;seek();
          video.addEventListener('seeked',seek);
          video.addEventListener('loadedmetadata',seek);
          video.addEventListener('progress',seek);
          cleanup=()=>{
            observer.disconnect();trigger.kill();
            video.removeEventListener('seeked',seek);
            video.removeEventListener('loadedmetadata',seek);
            video.removeEventListener('progress',seek);
          };
        }).catch(()=>{/* The poster and explicit playback remain available. */});
      },{rootMargin:'120px'});
      observer.observe(section);
      cleanup=()=>observer.disconnect();
    };
    sync();
    preference.addEventListener('change',sync);connection?.addEventListener('change',sync);
    return ()=>{generation++;cleanup?.();preference.removeEventListener('change',sync);connection?.removeEventListener('change',sync);};
  },[src,scrub]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) { pausedByVisitor.current = true; scrubPlayback.current='paused'; video.pause(); }
    else {
      pausedByVisitor.current = false;
      scrubPlayback.current='play';
      if(scrub&&Number.isFinite(video.duration)&&video.currentTime>=video.duration-.2)video.currentTime=0;
      video.dataset.userPlayIntent = 'true';
      void video.play().catch(() => { pausedByVisitor.current = true; scrubPlayback.current='paused'; });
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
