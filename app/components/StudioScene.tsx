'use client';
/* eslint-disable @next/next/no-img-element -- Local original-derived posters with explicit cinematic framing. */
import { gsap } from 'gsap';
import Link from 'next/link';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Pause, Play, ArrowUpRight, ArrowDown } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

const scenes = [
 {name:'Arena energy',film:'',poster:'/media/owner-selects/arena-jersey.jpeg',words:['Make it','happen.'],href:'/sports',link:'Sports & arena experience',position:'center 45%'},
 {name:'Your night',film:'/media/studio-originals/wedding-dance-1080.mp4',poster:'/media/studio-originals/wedding-dance-poster.webp',words:['Your people.','Your night.'],href:'/weddings',link:'The wedding experience',position:'center'},
 {name:'On stage',film:'/media/cinema/stage.mp4',poster:'/media/cinema/stage-poster.webp',words:['Live in','the moment.'],href:'/live-music',link:'Artists & live performance',position:'center 42%'},
 {name:'Corporate',film:'/media/cinema/corporate.mp4',poster:'/media/cinema/corporate-poster.webp',words:['Good energy.','Well timed.'],href:'/corporate-events',link:'Corporate & special events',position:'center 60%'},
] as const;
function subscribe(update:()=>void){
 const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
 const connection=(navigator as Navigator & {connection?:EventTarget}).connection;
 preference.addEventListener('change',update);connection?.addEventListener('change',update);
 return()=>{preference.removeEventListener('change',update);connection?.removeEventListener('change',update)};
}
function staticPreference(){return window.matchMedia('(prefers-reduced-motion: reduce)').matches||Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)}

/** A native-scroll film title sequence. Copy and booking remain independent of media. */
export function StudioScene(){
 const [scene,setScene]=useState(0);
 const [mediaReady,setMediaReady]=useState(false);
 const [visited,setVisited]=useState<number[]>([0]);
 const [paused,setPaused]=useState(false);
 const [visible,setVisible]=useState(true);
 const [pageVisible,setPageVisible]=useState(true);
 const [focusWithin,setFocusWithin]=useState(false);
 const reduce=useSyncExternalStore(subscribe,staticPreference,()=>true);
 const stopped=paused||reduce||!visible||!pageVisible||focusWithin;
 const root=useRef<HTMLElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const frames=useRef<Array<HTMLDivElement|null>>([]);
 const videos=useRef<Array<HTMLVideoElement|null>>([]);
 const progress=useRef<HTMLSpanElement>(null);
 const cycle=useRef<gsap.core.Tween|null>(null);
 const active=scenes[scene];

 // The opening image gets bandwidth before secondary marks and scene thumbnails.
 useEffect(()=>{
  const image=root.current?.querySelector<HTMLImageElement>('.cn-frame[data-scene="0"] .cn-film img');
  if(!image)return;
  let cancelled=false;
  void image.decode().catch(()=>{}).then(()=>{if(!cancelled)setMediaReady(true)});
  return()=>{cancelled=true};
 },[]);

 useEffect(()=>{
  const node=root.current;if(!node)return;
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.08});
  observer.observe(node);
  const sync=()=>setPageVisible(!document.hidden);
  document.addEventListener('visibilitychange',sync);
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync)};
 },[]);

 // One actual clock drives the visible progress and scene advance; pausing preserves elapsed time.
 useEffect(()=>{
  const node=progress.current;if(!node)return;
  const tween=gsap.fromTo(node,{scaleX:0},{scaleX:1,duration:8,ease:'none',paused:true,onComplete:()=>{const next=(scene+1)%scenes.length;setVisited(values=>values.includes(next)?values:[...values,next]);setScene(next)}});
  cycle.current=tween;
  return()=>{tween.kill();cycle.current=null};
 },[scene]);
 useEffect(()=>{cycle.current?.paused(stopped)},[stopped,scene]);

 useEffect(()=>{
  const currentVideos=videos.current.slice();
  currentVideos.forEach((video,index)=>{
   if(!video)return;
   if(index===scene&&!stopped)void video.play().catch(()=>{/* Poster and full scene copy remain available. */});
   else video.pause();
  });
  return()=>currentVideos.forEach(video=>video?.pause());
 },[scene,stopped]);

 useLayoutEffect(()=>{
  const frame=frames.current[scene];if(!frame||reduce)return;
  const context=gsap.context(()=>{
   gsap.timeline().addLabel('shutter')
    .fromTo('.cn-film',scene===0?{scale:1.03}:{clipPath:'inset(0% 0% 100% 0%)',scale:1.06},{clipPath:'inset(0% 0% 0% 0%)',scale:1,duration:1.15,ease:'power3.inOut'},'shutter')
    .addLabel('language',.12)
    .fromTo('.cn-word-inner',{yPercent:115,rotate:4},{yPercent:0,rotate:0,stagger:.13,duration:1.05,ease:'power4.out'},'language')
    .fromTo('.cn-scene-link',{opacity:0,y:12},{opacity:1,y:0,duration:.6},.65);
  },frame);
  return()=>context.revert();
 },[scene,reduce]);

 useEffect(()=>{
  if(reduce||!root.current)return;
  gsap.registerPlugin(ScrollTrigger);
  const context=gsap.context(()=>{
   gsap.timeline({scrollTrigger:{trigger:root.current,start:'top top',end:'bottom bottom',scrub:.5,invalidateOnRefresh:true}})
    .addLabel('presence')
    .to('.cn-headline',{yPercent:-8,xPercent:-2,scale:.98,ease:'none'},'presence')
    .to('.cn-film-field',{xPercent:2,scale:1.025,ease:'none'},'presence')
    .to('.cn-signature',{xPercent:2,letterSpacing:'-.035em',ease:'none'},'presence')
    .addLabel('handoff')
    .to('.cn-scroll-cue',{opacity:0,ease:'none'},'presence');
   gsap.utils.toArray<HTMLElement>('.st-approach h2,.st-experiences>h2,.st-artist h2').forEach(heading=>{
    gsap.fromTo(heading,{y:32},{y:0,ease:'none',scrollTrigger:{trigger:heading,start:'top 95%',end:'top 55%',scrub:.5}});
   });
  },root.current.parentElement??root.current);
  return()=>context.revert();
 },[reduce]);

 const choose=(index:number)=>{setVisited(values=>values.includes(index)?values:[...values,index]);setScene(index);setPaused(true)};
 return <section ref={root} className="cn-sequence" aria-label="DJ YS performance films" data-static={reduce} data-paused={stopped}
  onFocusCapture={event=>setFocusWithin(event.target.matches(':focus-visible'))} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocusWithin(false)}}>
  <div ref={stage} className="cn-stage">
   <div className="cn-grid" aria-hidden="true"/>
   {scenes.map((item,index)=><div key={item.name} ref={node=>{frames.current[index]=node}} className="cn-frame" data-active={scene===index} data-scene={index} aria-hidden={scene!==index} inert={scene!==index}>
    <div className="cn-film-field" aria-hidden="true"><div className="cn-film">{visited.includes(index)&&<img src={item.poster} srcSet={index===0?'/media/owner-selects/arena-jersey-768.jpg 768w, /media/owner-selects/arena-jersey.jpeg 1290w':undefined} sizes="(max-width:760px) 100vw, 76vw" alt="" fetchPriority={index===0?'high':undefined} loading={index===0?'eager':'lazy'} style={{objectPosition:item.position}}/>}
     {!reduce&&item.film&&index===scene&&<video ref={node=>{videos.current[index]=node}} src={item.film} poster={item.poster} muted loop playsInline preload="metadata" style={{objectPosition:item.position}}/>}
    </div></div>
    <div className="cn-headline" aria-label={item.words.join(' ')}>
     {item.words.map((word,wordIndex)=><div className={`cn-word cn-word-${wordIndex}`} key={word}><span className="cn-word-inner">{word}</span></div>)}
     <p className="cn-intro">DJ & emcee / Twin Cities + beyond</p><div className="cn-links"><Link className="cn-date" href="/booking">Check your date<ArrowUpRight aria-hidden="true"/></Link><Link className="cn-scene-link" href={item.href}>{item.link}<ArrowUpRight aria-hidden="true"/></Link></div>
    </div>
   </div>)}
   <div className="cn-bottom">
    <div className="cn-identity"><h1 className="cn-signature">DJ YS</h1><span className="cn-mih">{mediaReady?<img fetchPriority="low" src="/media/owner-selects/mih-chrome-320.png" alt="Make It Happen Entertainment" width="320" height="289"/>:<span className="sr-only">Make It Happen Entertainment</span>}</span></div>
    <div className="cn-controls"><div className="cn-clock"><span>{String(scene+1).padStart(2,'0')} / {active.name}</span><div className="cn-progress"><span ref={progress}/></div><button type="button" className="cn-pause" disabled={reduce} aria-label={reduce?'Motion disabled by your preferences':paused?'Play scene motion':'Pause scene motion'} onClick={()=>{setFocusWithin(false);setPaused(value=>!value)}}>{paused||reduce?<Play aria-hidden="true"/>:<Pause aria-hidden="true"/>}</button></div>
     <nav className="cn-scene-nav" aria-label="Choose an experience scene">{scenes.map((item,index)=><button type="button" key={item.name} onClick={()=>choose(index)} aria-label={`Show ${item.name} scene`} aria-pressed={scene===index}><span className="cn-scene-thumb" aria-hidden="true">{mediaReady&&<img src={`/media/cinema/scene-thumb-${index}.jpg`} alt="" loading="lazy" fetchPriority="low" width="120" height="68"/>}</span><span>{item.name}</span></button>)}</nav>
    </div>
   </div>
   <a className="cn-scroll-cue" href="#cinema-approach">Scroll to feel the shift<ArrowDown aria-hidden="true"/></a>
  </div>
 </section>;
}
