'use client';

import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import styles from './arena-scroll-film.module.css';

export function ArenaScrollFilm({src, poster, captions}: {src:string;poster:string;captions?:string}) {
 const section=useRef<HTMLElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const media=useRef<HTMLVideoElement>(null);
 const [scrub,setScrub]=useState(false);
 const [manual,setManual]=useState(false);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>setScrub(!mq.matches&&!(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData);
  update();mq.addEventListener('change',update);
  return()=>mq.removeEventListener('change',update);
 },[]);
 useEffect(()=>{
  const root=section.current,holder=stage.current,video=media.current;
  if(!scrub||manual||failed||!root||!holder||!video)return;
  let frame=0,near=false,last=-1;
  const seek=()=>{
   frame=0;if(!near||document.hidden||!Number.isFinite(video.duration)||video.duration<=0||video.seeking)return;
   const travel=Math.max(1,root.offsetHeight-holder.offsetHeight);
   const top=parseFloat(getComputedStyle(holder).top)||0;
   const p=Math.min(1,Math.max(0,(top-root.getBoundingClientRect().top)/travel));
   const target=p*Math.max(0,video.duration-.12);
   if(Math.abs(last-target)<.09)return;
   try{video.currentTime=target;last=target;}catch{/* native controls remain available */}
  };
  const queue=()=>{if(!frame&&near)frame=requestAnimationFrame(seek)};
  const io=new IntersectionObserver(([entry])=>{
   near=entry.isIntersecting;
   if(near&&video.preload==='none'){video.preload='metadata';if(video.readyState===0)video.load();}
   queue();
  },{rootMargin:'300px 0px'});
  io.observe(root);
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
  video.addEventListener('loadedmetadata',queue);video.addEventListener('seeked',queue);
  return()=>{io.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);video.removeEventListener('loadedmetadata',queue);video.removeEventListener('seeked',queue);};
 },[scrub,manual,failed]);
 const usePlayer=()=>{const v=media.current;if(!v)return;setManual(true);v.controls=true;v.muted=false;if(v.currentTime>v.duration-.25)v.currentTime=0;void v.play().catch(()=>{});};
 return <section id="arena-cut" ref={section} className={styles.film} data-arena-scroll={scrub&&!manual&&!failed?'active':'off'} aria-labelledby="arena-film-heading">
  <div className={styles.stage} ref={stage}>
   <div className={styles.meta}><h2 id="arena-film-heading">Inside the arena.</h2><span>DJ YS / Event footage</span></div>
   <video ref={media} muted={!manual} controls={manual||!scrub||failed} playsInline preload="none" poster={poster} onError={()=>setFailed(true)} aria-label="DJ YS arena performance">
    <source src={src} type="video/mp4"/>
    {captions&&<track src={captions} kind="captions" srcLang="en" label="English"/>}
   </video>
   <div className={styles.actions}>
    {scrub&&!manual&&!failed?<><span>Scroll to scrub through the film</span><button type="button" onClick={usePlayer}><Play size={15} aria-hidden="true"/> Play with sound</button></>:<span>{failed?'The film could not load.':'Use the player to watch the full film.'}</span>}
   </div>
  </div>
 </section>;
}

