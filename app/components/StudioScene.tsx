'use client';
/* eslint-disable @next/next/no-img-element -- Local original-derived posters with explicit cinematic framing. */
import { gsap } from 'gsap';
import Link from 'next/link';
import { Pause, Play, ArrowUpRight, ArrowDown } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

type Moment={overscan?:boolean;fullPortrait?:boolean;poster:string;film?:string;position:string;mobilePosition?:string;label:string};
const scenes:ReadonlyArray<{name:string;words:readonly string[];href:string;link:string;moments:readonly Moment[]}>= [
 {name:'Arena energy',words:['Make it','happen.'],href:'/sports',link:'Sports & arena experience',moments:[
  {poster:'/media/owner-selects/arena-jersey.jpeg',position:'center 45%',mobilePosition:'center 36%',label:'Before the lights'},
  {poster:'/media/owner-selects/on-ice.jpeg',position:'center 48%',mobilePosition:'center 40%',label:'On the ice'},
  {overscan:true,poster:'/media/owner-selects/arena-colleagues.jpg',position:'center 38%',mobilePosition:'center 30%',label:'In good company'}]},
 {name:'Your night',words:['Your people.','Your night.'],href:'/weddings',link:'The wedding experience',moments:[
  {poster:'/media/owner-selects/wedding-ceremony-arch.webp',position:'center 52%',mobilePosition:'center 50%',label:'Make space for the moment'},
  {poster:'/media/owner-selects/wedding-couple-and-room.webp',position:'center 45%',mobilePosition:'center 45%',label:'Love at full volume'},
  {poster:'/media/studio-originals/wedding-close-dance-poster.webp',film:'/media/studio-originals/wedding-close-dance.mp4',position:'center 35%',mobilePosition:'center 38%',label:'Just the two of you'}]},
 {name:'On stage',words:['Live in','the moment.'],href:'/live-music',link:'Artists & live performance',moments:[
  {poster:'/media/owner-selects/live-microphone.webp',position:'center',mobilePosition:'center',fullPortrait:true,label:'Behind the sound'},
  {poster:'/media/cinema/stage-poster.webp',film:'/media/cinema/stage.mp4',position:'center 42%',label:'Turn it up'},
  {poster:'/media/owner-selects/live-original-1800.jpg',position:'center 32%',mobilePosition:'center 30%',label:'Meet the energy'}]},
 {name:'Corporate',words:['Good energy.','Well timed.'],href:'/corporate-events',link:'Corporate & special events',moments:[
  {poster:'/media/owner-selects/redbull-vehicle.jpeg',position:'center 50%',label:'Beyond the ballroom'},
  {poster:'/media/owner-selects/corporate-delta-tarmac.webp',position:'center 48%',mobilePosition:'64% center',label:'On the tarmac'},
  {poster:'/media/owner-selects/corporate-fox9-fair.webp',position:'center 44%',mobilePosition:'43% center',label:'Fox 9 at the State Fair'}]},
];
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
 const [posterReady,setPosterReady]=useState(false);
 const [moment,setMoment]=useState(0);
 const momentRef=useRef(0);
 const [seenMoments,setSeenMoments]=useState<string[]>(['0-0']);
 const [readyMoments,setReadyMoments]=useState<string[]>([]);
 const [paused,setPaused]=useState(false);
 const [visible,setVisible]=useState(true);
 const [pageVisible,setPageVisible]=useState(true);
 const [focusWithin,setFocusWithin]=useState(false);
 const reduce=useSyncExternalStore(subscribe,staticPreference,()=>true);
 const stopped=paused||reduce||!visible||!pageVisible||focusWithin||!readyMoments.includes(`${scene}-${moment}`);
 const root=useRef<HTMLElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const arenaBase=useRef<HTMLImageElement>(null);
 const arenaCutout=useRef<HTMLImageElement>(null);
 const frames=useRef<Array<HTMLDivElement|null>>([]);
 const videos=useRef<Array<HTMLVideoElement|null>>([]);
 const progress=useRef<HTMLSpanElement>(null);
 const cycle=useRef<gsap.core.Tween|null>(null);
 const drift=useRef<gsap.core.Tween|null>(null);
 const markReady=(sceneIndex:number,momentIndex:number)=>setReadyMoments(values=>values.includes(`${sceneIndex}-${momentIndex}`)?values:[...values,`${sceneIndex}-${momentIndex}`]);
 const active=scenes[scene];
 const currentMoment=active.moments[moment];
 const showMoment=(index:number,sceneIndex=scene)=>{momentRef.current=index;setMoment(index);setSeenMoments(values=>values.includes(`${sceneIndex}-${index}`)?values:[...values,`${sceneIndex}-${index}`])};

 // The opening image gets bandwidth before secondary marks and scene thumbnails.
 useEffect(()=>{
  const image=root.current?.querySelector<HTMLImageElement>('.cn-frame[data-scene="0"] .cn-film img');
  if(!image)return;
  let cancelled=false;
  void image.decode().catch(()=>{}).then(()=>{if(!cancelled){setMediaReady(true);setReadyMoments(values=>values.includes('0-0')?values:[...values,'0-0'])}});
  return()=>{cancelled=true};
 },[]);

 // Both responsive photo layers must be drawable before the overlay replaces the signature.
 // Checking decoded pixels also handles an image that loaded before React hydration.
 useEffect(()=>{
  const base=arenaBase.current,cutout=arenaCutout.current;
  if(!base||!cutout)return;
  let active=true;
  void Promise.all([base.decode(),cutout.decode()]).then(()=>{
   if(active&&base.naturalWidth>0&&cutout.naturalWidth>0)setPosterReady(true);
  }).catch(()=>{/* Leave the original signature visible if either image cannot decode. */});
  return()=>{active=false};
 },[]);

 // Warm only the next photograph, after the opening image has decoded.
 useEffect(()=>{
  if(!mediaReady||reduce||stopped)return;
  const next=moment<2?scenes[scene].moments[moment+1]:scenes[(scene+1)%scenes.length].moments[0];
  const image=new Image();image.fetchPriority='low';image.src=next.poster;
 },[mediaReady,reduce,stopped,scene,moment]);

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
  const tween=gsap.fromTo(node,{scaleX:0},{scaleX:1,duration:12,ease:'none',paused:true,onUpdate:function(){const index=Math.min(2,Math.floor(this.progress()*3));if(momentRef.current!==index){momentRef.current=index;setMoment(index);setSeenMoments(values=>values.includes(`${scene}-${index}`)?values:[...values,`${scene}-${index}`])}},onComplete:()=>{const next=(scene+1)%scenes.length;momentRef.current=0;setMoment(0);setSeenMoments(values=>values.includes(`${next}-0`)?values:[...values,`${next}-0`]);setScene(next)}});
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
 },[scene,moment,stopped]);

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

 useLayoutEffect(()=>{
  if(reduce)return;
  const node=root.current?.querySelector(`[data-scene="${scene}"] [data-moment="${moment}"]`);
  if(!node)return;
  const context=gsap.context(()=>{
   drift.current=gsap.fromTo('.cn-shot-image,.cn-poster-cutout',{scale:1.055},{scale:1,duration:4.4,ease:'none',paused:true});
   if(scene!==0||moment!==0){
    gsap.fromTo('.cn-slice',{xPercent:index=>index%2?12:-12,opacity:1},{xPercent:0,opacity:0,stagger:.065,duration:.85,ease:'power3.inOut'});
   }
  },node);
  return()=>{context.revert();drift.current=null};
 },[scene,moment,reduce]);
 useEffect(()=>{drift.current?.paused(stopped)},[stopped,scene,moment]);

 useEffect(()=>{
  if(reduce||!mediaReady||!root.current)return;
  let cancelled=false;
  let context:gsap.Context|undefined;
  // Scroll effects enhance the decoded opening; their library does not compete with it.
  void import('gsap/ScrollTrigger').then(({ScrollTrigger})=>{
   if(cancelled||!root.current)return;
   gsap.registerPlugin(ScrollTrigger);
   context=gsap.context(()=>{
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
  }).catch(()=>{/* Native scrolling, scene motion and booking remain available. */});
  return()=>{cancelled=true;context?.revert()};
 },[reduce,mediaReady]);

 const choose=(index:number)=>{cycle.current?.progress(0);showMoment(0,index);setScene(index);setPaused(false)};
 return <section ref={root} className="cn-sequence" aria-label="DJ YS performance films" data-static={reduce} data-paused={stopped}
  onFocusCapture={event=>setFocusWithin(event.target.matches(':focus-visible'))} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocusWithin(false)}}>
  <div ref={stage} className="cn-stage" data-arena-poster={posterReady&&scene===0&&moment===0}>
   <div className="cn-grid" aria-hidden="true"/>
   {scenes.map((item,index)=><div key={item.name} ref={node=>{frames.current[index]=node}} className="cn-frame" data-active={scene===index} data-scene={index} aria-hidden={scene!==index} inert={scene!==index}>
    <div className="cn-film-field" aria-hidden="true"><div className="cn-film">{item.moments.map((media,momentIndex)=>{
     const opening=index===0&&momentIndex===0;
     const shown=seenMoments.includes(`${index}-${momentIndex}`);
     const playing=index===scene&&momentIndex===moment;
     const source=opening?'/media/owner-selects/arena-jersey-768.jpg 768w, /media/owner-selects/arena-jersey.jpeg 1290w':undefined;
     const mediaStyle={...(media.overscan?{width:'110%',height:'110%',left:'-5%',top:'-5%'}:{}),objectPosition:media.position,'--moment-mobile-position':media.mobilePosition??media.position} as React.CSSProperties;
     return <div className="cn-shot" key={media.poster} data-moment={momentIndex} data-active={playing} data-full-portrait={media.fullPortrait||undefined}>
      {shown&&<img ref={opening?arenaBase:undefined} className="cn-shot-image" onLoad={()=>markReady(index,momentIndex)} onError={()=>markReady(index,momentIndex)} src={media.poster} srcSet={source} sizes="(max-width:760px) 100vw, 76vw" alt="" fetchPriority={opening?'high':undefined} loading={opening?'eager':'lazy'} style={mediaStyle}/>}
      {opening&&<>
       <span className="cn-poster-title" aria-hidden="true">DJ YS</span>
       <img ref={arenaCutout} className="cn-poster-cutout" src="/media/owner-selects/arena-subject-poster.webp" fetchPriority="auto" alt="" aria-hidden="true" style={mediaStyle}/>
      </>}
      {!reduce&&media.film&&playing&&<video ref={node=>{videos.current[index]=node}} src={media.film} poster={media.poster} muted loop playsInline preload="metadata" style={mediaStyle}/>}
      {!reduce&&playing&&!opening&&<div className="cn-slices">{[0,1,2,3,4].map(band=><span className="cn-slice" key={band} style={{clipPath:`inset(${band*20}% 0 ${80-band*20}% 0)`}}><img src={media.poster} alt="" style={mediaStyle}/></span>)}</div>}
     </div>;
    })}</div></div>
    <div className="cn-headline" aria-label={item.words.join(' ')}>
     {item.words.map((word,wordIndex)=><div className={`cn-word cn-word-${wordIndex}`} key={word}><span className="cn-word-inner">{word}</span></div>)}
     <p className="cn-intro">DJ & emcee / Twin Cities + beyond</p><div className="cn-links"><Link className="cn-date" href="/booking">Check your date<ArrowUpRight aria-hidden="true"/></Link><Link className="cn-scene-link" href={item.href}>{item.link}<ArrowUpRight aria-hidden="true"/></Link></div>
    </div>
   </div>)}
   <div className="cn-bottom">
    <div className="cn-identity"><h1 className="cn-signature">DJ YS</h1><span className="cn-mih">{mediaReady?<img fetchPriority="low" src="/media/owner-selects/mih-chrome-320.png" alt="Make It Happen Entertainment" width="320" height="289"/>:<span className="sr-only">Make It Happen Entertainment</span>}</span></div>
    <div className="cn-controls"><div className="cn-moment-controls"><span key={`${scene}-${moment}`} className="cn-moment-caption">{currentMoment.label}</span><div role="group" aria-label="Moments in this scene">{active.moments.map((media,index)=><button key={media.poster} type="button" aria-label={`Show moment ${index+1}: ${media.label}`} aria-pressed={moment===index} onClick={()=>{showMoment(index);cycle.current?.progress((index+.02)/3);setPaused(true)}}><span/></button>)}</div><span className="cn-moment-count">{String(moment+1).padStart(2,'0')} / 03</span></div><div className="cn-clock"><span>{String(scene+1).padStart(2,'0')} / {active.name}</span><div className="cn-progress"><span ref={progress}/></div><button type="button" className="cn-pause" disabled={reduce} aria-label={reduce?'Motion disabled by your preferences':paused?'Play scene motion':'Pause scene motion'} onClick={()=>{setFocusWithin(false);setPaused(value=>!value)}}>{paused||reduce?<Play aria-hidden="true"/>:<Pause aria-hidden="true"/>}</button></div>
     <nav className="cn-scene-nav" aria-label="Choose an experience scene">{scenes.map((item,index)=><button type="button" key={item.name} onClick={()=>choose(index)} aria-label={`Show ${item.name} scene`} aria-pressed={scene===index}><span className="cn-scene-thumb" aria-hidden="true">{mediaReady&&<img src={`/media/cinema/scene-thumb-${index}.jpg`} alt="" loading="lazy" fetchPriority="low" width="120" height="68"/>}</span><span>{item.name}</span></button>)}</nav>
    </div>
   </div>
   <a className="cn-scroll-cue" href="#cinema-approach">Scroll to feel the shift<ArrowDown aria-hidden="true"/></a>
  </div>
 </section>;
}
