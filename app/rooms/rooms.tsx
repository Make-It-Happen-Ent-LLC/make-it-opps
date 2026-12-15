"use client";
import { Fragment, useEffect, useRef, useState, type MouseEvent } from "react";
import {MotionConfig,motion,useReducedMotion} from "motion/react";
import { Toggle, ToggleIcon } from "@ui-sdk/react/toggle";
import {defineCatalog} from "@json-render/core";
import {JSONUIProvider,Renderer,defineRegistry,type Spec} from "@json-render/react";
import {schema} from "@json-render/react/schema";
import {z} from "zod";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import { legacyReviewHref } from "@/lib/review-navigation";
import styles from "./rooms.module.css";
import { RoomShader } from "./room-shader";

const rooms = [
  {id:"arena", label:"Arena",title:["DJ","YS"],line:"Hold the room.",detail:"The lights go up. The room becomes an instrument.",edition:"The Arena",frameLabel:"Rinkside / before the lights",poster:"/media/dj-ys-wild-on-ice.jpeg",video:"/media/arena-hero-original-720.mp4",event:"sports"},
  {id:"weddings",label:"Weddings",title:["Your people.","Your night."],line:"Some moments need room.",detail:"Make the first dance feel like you. Build the rest of the night around it.",edition:"The Wedding",frameLabel:"From the dance floor",poster:"/media/redesign/wedding-first-dance-1280.webp",video:"/media/redesign/wedding-first-dance-silent.mp4",event:"wedding"},
  {id:"live",label:"On Stage",title:["When the room","moves."],line:"Nothing on autopilot.",detail:"The next record is a decision made with the people in front of the booth.",edition:"The Live Set",frameLabel:"Live room / in motion",poster:"/media/redesign/live-crowd-wide-1280.webp",video:"/media/redesign/live-crowd-wide-silent.mp4",event:"nightlife"},
  {id:"corporate",label:"Corporate",title:["Good energy.","Well executed."],line:"Read the run of show.",detail:"Walk-ons, live mixing and clean handoffs, with the pace tuned to the room.",edition:"The Brand Room",frameLabel:"From the booth",poster:"/media/selected/corporate-namm-booth-poster.jpg",video:"/media/selected/corporate-namm-booth.mp4",event:"corporate"}
] as const;
type Room=typeof rooms[number];
const catalog = defineCatalog(schema, {
  components:{
    Booking: {
      props:z.object({label:z.string(), href:z.enum(["/booking?event=sports","/booking?event=wedding","/booking?event=nightlife","/booking?event=corporate"])}),
      description:"Safe navigation to the existing booking experience."
    }
  },actions:{}
});
const {registry}=defineRegistry(catalog,{components:{
  Booking:({props})=><a className={styles.book} href={props.href}>{props.label}<Arrow/></a>
}});
const mediaPrefix = "";
function mediaPath(path:string){return mediaPrefix+path;}
function Arrow(){return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"/></svg>;}
function RoomAction({room}:{room:Room}){
  const spec:Spec={root:"booking",elements:{booking:{type:"Booking",props:{label:"Check your date",href:"/booking?event="+room.event}}}};
  return <JSONUIProvider registry={registry}><Renderer spec={spec} registry={registry}/></JSONUIProvider>;
}

function RoomPanel({room,index,playing,shaderActive}:{room:Room;index:number;playing:boolean;shaderActive:boolean}){
  const film=useRef<HTMLVideoElement>(null);
  const [phase,setPhase]=useState(false);
  const [settled,setSettled]=useState(false);
  const [hasStarted,setHasStarted]=useState(false);
  useEffect(()=>{
    const video=film.current;
    if(!video) return;
    if(!playing){video.pause();return;}
    video.play().catch(()=>{/* The original poster remains visible with autoplay restrictions. */});
  },[playing]);
  const arena=room.id==="arena";
  const filmPath=arena?"/media/archive/ys-booth-loop.mp4":room.video;
  useEffect(()=>{ if(!playing){setPhase(false);setSettled(false);} },[playing]);
  return <section id={room.id} className={styles.room} aria-labelledby={room.id+"-title"} data-room={room.id}>
    <div className={styles.viewport}>
      <div className={styles.shaderBand} data-shader-band="" aria-hidden="true">
        {shaderActive && <RoomShader room={room.id} enabled={playing} className={styles.shader}/>}
      </div>
      <div className={styles.back} aria-hidden="true">
        {/* These are same-origin, owned editorial assets, not generated people. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mediaPath(room.poster)} className={styles.poster} data-room-poster="" alt="" loading={index===0?"eager":"lazy"} fetchPriority={index===0?"high":"auto"} />
        {arena&&<>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaPath("/media/owner-selects/arena-jersey.jpeg")} className={styles.payoff} alt="" loading="lazy" data-payoff="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaPath("/media/field-notes/arena-booth.webp")} className={styles.booth} alt="" loading="lazy" data-booth="" />
        </>}
        <video ref={film} onPlaying={()=>setHasStarted(true)} className={styles.film} data-film="" data-ready={settled&&hasStarted&&playing&&(!arena||phase)?"yes":"no"} src={playing?mediaPath(filmPath):undefined} loop muted playsInline preload="none" onLoadedData={()=>setSettled(true)} onError={()=>setSettled(false)} />
      </div>
      {arena && <span className={styles.sr} ref={(node)=>{if(!node)return; const h=(event:Event)=>setPhase((event as CustomEvent<boolean>).detail); node.addEventListener("arena-booth",h); return ()=>node.removeEventListener("arena-booth",h);}} data-arena-phase="">Three arena beats: before the lights, the room ignites, and behind the sound.</span>}
      <div className={styles.shade} data-shade="" aria-hidden="true" />
      <div className={styles.chrome} aria-hidden="true"><span>DJ YS <b>/</b> THE ROOMS</span><span>{room.edition} <b>/</b> {String(index+1).padStart(2,"0")}</span></div>
      {!arena&&<div className={styles.frameNote} aria-hidden="true"><i/>{room.frameLabel}</div>}
      {room.id==="live"&&<figure className={styles.liveStill} data-live-still="" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/owner-selects/live-microphone.webp" alt="" loading="lazy"/>
        <figcaption>On the mic / artist portrait</figcaption>
      </figure>}
      {room.id==="corporate"&&<figure className={styles.corporateStill} data-brand-still="" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/selected/redbull-vehicle-original.jpeg" alt="" loading="lazy"/>
        <figcaption>Separate assignment / Red Bull activation</figcaption>
      </figure>}
      {arena&&<div className={styles.stageCard} aria-hidden="true"><span data-cue="quiet">01 / BEFORE THE LIGHTS</span><span data-cue="crowd">02 / THE ROOM IGNITES</span><span data-cue="booth">03 / BEHIND THE SOUND</span></div>}
      <div className={styles.copy}>
        <h2 id={room.id+"-title"} data-poster-type="" aria-label={room.title.join(" ")}>{room.title.map((word)=><span aria-hidden="true" key={word}>{word}</span>)}</h2>
        <div className={styles.copyRule}/>
        <p className={styles.line}>{room.line}</p><p className={styles.detail}>{room.detail}</p>
        <div className={styles.ctas}><RoomAction room={room}/><a className={styles.explore} href={legacyReviewHref(room.id) ?? "/#experiences"}>Explore {room.label}<Arrow/></a></div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {arena&&<img src="/media/owner-selects/arena-subject-poster.webp" className={styles.subject} alt="" aria-hidden="true" loading="lazy" data-subject="" />}
      <div className={styles.framing} data-framing="" aria-hidden="true"/>
      <div className={styles.score} aria-hidden="true"><span data-score-fill=""/></div>
    </div>
  </section>;
}
function EditorialBridge({from,to,index,onJump}:{from:Room;to:Room;index:number;onJump:(event:MouseEvent<HTMLAnchorElement>,id:Room["id"])=>void}){
  return <div className={styles.bridge} data-bridge={from.id} aria-label={`From ${from.label} to ${to.label}`}>
    <span className={styles.bridgeIndex}>0{index+1} <span aria-hidden="true">/</span> 0{index+2}</span>
    <span className={styles.bridgeLine} aria-hidden="true"/>
    <a href={"#"+to.id} className={styles.bridgeNext} onClick={event=>onJump(event,to.id)}>Next room <strong>{to.edition}</strong><Arrow/></a>
  </div>;
}

export function Rooms(){
  const root=useRef<HTMLElement>(null);
  const [active,setActive]=useState<Room["id"]>("arena");
  const [paused,setPaused]=useState(false);
  const reduced=useReducedMotion();
  function jumpToRoom(event:MouseEvent<HTMLAnchorElement>,id:Room["id"]){
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const target=document.getElementById(id);
    if(!target)return;
    event.preventDefault();
    if(window.location.hash!=="#"+id)window.history.pushState(null,"","#"+id);
    target.scrollIntoView({block:"start",behavior:"instant"});
    setActive(id);
  }
  useEffect(()=>{
    const scene=root.current;
    if(!scene) return;
    const nodes=Array.from(scene.querySelectorAll<HTMLElement>("[data-room]"));
    const observer=new IntersectionObserver(()=>{
      const focusLine=window.innerHeight*.5;
      const candidate=nodes.find(node=>{const rect=node.getBoundingClientRect();return rect.top<=focusLine&&rect.bottom>focusLine;});
      const found=rooms.find(r=>r.id===candidate?.dataset.room);
      if(found) setActive(found.id);
    },{rootMargin:"-30% 0px -35% 0px",threshold:0});
    nodes.forEach(n=>observer.observe(n));
    if(paused||reduced) return ()=>observer.disconnect();
    gsap.registerPlugin(ScrollTrigger);
    const mm=gsap.matchMedia(scene);
    mm.add("(prefers-reduced-motion: no-preference)",()=>{
      for(const [i,n] of nodes.entries()){
        const phaseEl=n.querySelector("[data-arena-phase]");
        let boothActive=false;
        const tl=gsap.timeline({scrollTrigger:{trigger:n,start:"top top",end:"bottom bottom",scrub:0.42,invalidateOnRefresh:true,onUpdate:(self)=>{
          const next=self.progress>.66;
          if(next!==boothActive){boothActive=next;phaseEl?.dispatchEvent(new CustomEvent("arena-booth",{detail:next}));}
        }}});
        const title=n.querySelector("[data-poster-type]");
        const framing=n.querySelector("[data-framing]");
        const back=n.querySelector("[data-film]");
        const score=n.querySelector("[data-score-fill]");
        const poster=n.querySelector("[data-room-poster]");
        tl.to(score,{scaleX:1,duration:1,ease:"none"},0);
        if(i===0){
          const payoff=n.querySelector("[data-payoff]");
          const booth=n.querySelector("[data-booth]");
          const subject=n.querySelector("[data-subject]");
          const wordEnd=n.querySelector("[data-poster-type] span:last-child");
          const quiet=n.querySelector("[data-cue='quiet']");
          const crowd=n.querySelector("[data-cue='crowd']");
          const last=n.querySelector("[data-cue='booth']");
          tl.to(quiet,{autoAlpha:0,duration:.13},.15)
            .to(payoff,{autoAlpha:1,scale:1.045,duration:.22},.17)
            .to(subject,{autoAlpha:1,scale:1.045,duration:.22},.17)
            .to(crowd,{autoAlpha:1,duration:.14},.24)
            .to(wordEnd,{x:()=>window.innerWidth*.30,duration:.22,ease:"power2.inOut"},.17)
            .to(title,{xPercent:5,scale:1.12,duration:.31,ease:"power1.inOut"},.18)
            .to(crowd,{autoAlpha:0,duration:.13},.53)
            .to(booth,{autoAlpha:1,scale:1.06,duration:.24},.57)
            .to(subject,{autoAlpha:0,duration:.15},.58)
            .to(last,{autoAlpha:1,duration:.14},.65)
            .to(wordEnd,{x:0,duration:.20,ease:"power2.inOut"},.59)
            .to(title,{xPercent:0,scale:.93,duration:.25,ease:"power2.inOut"},.62);
        }else if(i===1){
          tl.fromTo(framing,{clipPath:"inset(0 38% 0 0)"},{clipPath:"inset(0 0% 0 0)",duration:.82,ease:"none"},.05);
          tl.to(back,{scale:1.09,duration:1,ease:"none"},0);
          tl.to(poster,{scale:1.032,duration:1,ease:"none"},0);
        }else if(i===2){
          tl.fromTo(framing,{scaleY:.18},{scaleY:1,duration:1,ease:"none"},0);
          tl.to(back,{scale:1.10,yPercent:-2,duration:1,ease:"none"},0);
          tl.to(n.querySelector("[data-live-still]"),{yPercent:-11,rotation:-1.2,duration:1,ease:"none"},0);
        }else{
          tl.fromTo(framing,{clipPath:"inset(0 65% 0 0)"},{clipPath:"inset(0 0% 0 0)",duration:.86,ease:"none"},0);
          tl.to(back,{scale:1.12,duration:1,ease:"none"},0);
          tl.to(n.querySelector("[data-brand-still]"),{xPercent:6,yPercent:-9,duration:1,ease:"none"},0);
        }
      }
    });
    return ()=>{observer.disconnect();mm.revert();};
  },[paused,reduced]);
  return <MotionConfig reducedMotion="user"><main ref={root} className={styles.root} data-static={reduced?"yes":"no"}>
    <a href="#arena" className={styles.skip}>Skip to rooms</a>
    <h1 className={styles.sr}>DJ YS: The Rooms</h1>
    {rooms.map((room,i)=><Fragment key={room.id}><RoomPanel room={room} index={i} playing={active===room.id&&!paused&&!reduced} shaderActive={active===room.id}/>{rooms[i+1]&&<EditorialBridge from={room} to={rooms[i+1]} index={i} onJump={jumpToRoom}/>}</Fragment>)}
    <nav className={styles.rail} aria-label="Jump to a room">
      {rooms.map((room,i)=><motion.a key={room.id} href={"#"+room.id} onClick={event=>jumpToRoom(event,room.id)} aria-current={active===room.id?"location":undefined} whileTap={reduced?undefined:{scale:.97}}><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>{room.label}</motion.a>)}
      <Toggle pressed={paused||Boolean(reduced)} disabled={Boolean(reduced)} aria-label={reduced?"Reduced motion":"Pause room motion"} onPressedChange={setPaused}><ToggleIcon className={styles.motionIcon}>{paused?"▶":"Ⅱ"}</ToggleIcon><span className={styles.motionLabel}>{reduced?"Reduced motion":paused?"Play motion":"Pause motion"}</span></Toggle>
    </nav>
  </main></MotionConfig>;
}
