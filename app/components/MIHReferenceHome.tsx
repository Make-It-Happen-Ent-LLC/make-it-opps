'use client';
import { DjysCareerTimeline } from "./DjysCareerTimeline";
import { DjysExperienceIndex } from "./DjysExperienceIndex";
/* eslint-disable @next/next/no-html-link-for-pages -- public Vinext journeys use full-document links. */
import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, ArrowRight, ArrowLeft, ArrowDown, ArrowUp, Pause, Play, Volume2, VolumeX, Camera, Video, Users, Music2 } from 'lucide-react';
import { AvailabilityForm } from './AvailabilityForm';
import { SiteHeader } from './SiteHeader';
import { HeroScenePicker } from './HeroScenePicker';
import { heroScenes, heroBookingHref, type HeroScene } from '@/lib/djys-hero-scenes';

const anchors = [['About','about'],['Rooms','rooms'],['Reels','reels'],['Mission','mission'],['Reviews','reviews'],['Contact','contact']];
const socials = [['Instagram','https://www.instagram.com/dj_ys/'],['TikTok','https://www.tiktok.com/@dj_ys'],['YouTube','https://www.youtube.com/djyoungstar651'],['Facebook','https://www.facebook.com/YoungStar651']];
const socialHandles = ['@dj_ys','@dj_ys','djyoungstar651','YoungStar651'];
const socialIcons = [Camera,Music2,Video,Users];
const services = [
 {name:'Weddings',href:'/weddings',copy:'Your people, your story, your soundtrack. Plan the important moments, then let the music follow the energy of your celebration.',tags:['Your music','Your moments'],image:'/media/redesign/wedding-first-dance-1280.webp',alt:'A wedding first dance'},
 {name:'Corporate',href:'/corporate-events',copy:'DJ and emcee services that fit your audience and serve the program. Talk through production, cues and atmosphere together.',tags:['DJ + emcee','Lighting + audio'],image:'/media/redesign/corporate-ces-portrait-1280.webp',alt:'DJ YS at a corporate event'},
 {name:'Sports',href:'/sports',copy:'Music on cue and live crowd response from inside the building.',tags:['Game-night energy','Production cues'],image:'/media/worlds/arena-1536.webp',alt:'DJ YS in an arena'},
 {name:'Live',href:'/live',copy:'A set that follows the artist, the venue and the people in front of you.',tags:['Live stages','Nightlife'],image:'/media/worlds/nightlife-1536.webp',alt:'DJ YS behind the decks'},
 {name:'Private',href:'/booking?event=private',copy:'Birthdays, family parties, school dances and proms. Share the music and moments you want in the room.',tags:['Celebrations','School dances'],image:'/media/worlds/private-1536.webp',alt:'A private event'},
];
const reviews = [
 {heading:'“A great thought partner”',summary:'Leila K. highlighted the planning conversations, music for guests of different ages and tastes, and an energetic dance floor to close the gala.',event:'MN Opera gala',detail:'Leila K. · July 11, 2022',source:'https://www.thebash.com/eventdj/djyoungstar',label:'Read the published review',kind:'Published review'},
];

function Label({number,children}:{number:string;children:React.ReactNode}) { return <p className="mh-label"><span>({number})</span><i aria-hidden="true"/>{children}</p>; }
function Action({href,children,dark=false}:{href:string;children:React.ReactNode;dark?:boolean}) { return <a className={`mh-action${dark?' mh-action-dark':''}`} href={href}>{children}<span><ArrowUpRight aria-hidden="true"/></span></a>; }
function staticPreference(){return window.matchMedia('(prefers-reduced-motion: reduce)').matches||Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)}
function subscribePreference(update:()=>void){const media=window.matchMedia('(prefers-reduced-motion: reduce)');media.addEventListener('change',update);return()=>media.removeEventListener('change',update)}

export function MIHReferenceHome({showCredentialAssets,editorialCopy,hasFieldNotes}:{showCredentialAssets:boolean;editorialCopy?:{tagline:string;intro:string};hasFieldNotes?:boolean}){
 const heroVideo=useRef<HTMLVideoElement>(null);
 const hero=useRef<HTMLElement>(null);
 const root=useRef<HTMLDivElement>(null);
 const [paused,setPaused]=useState(false);
 const [muted,setMuted]=useState(true);
 const [captions,setCaptions]=useState(false);
 const [requested,setRequested]=useState(false);
 const [sceneChoice,setSceneChoice]=useState<HeroScene|null>(null);
 const [failedScene,setFailedScene]=useState<HeroScene|null>(null);
 const scene=heroScenes.find(s=>s.id===sceneChoice)??heroScenes[0];
 const still=failedScene===scene.id ? heroScenes[0] : scene;
 function chooseScene(id:HeroScene) {
  if(id===sceneChoice) return;
  if(id!==scene.id) {
   heroVideo.current?.pause();
   setRequested(false);setPaused(false);setMuted(true);setCaptions(false);
  }
  setFailedScene(null);setSceneChoice(id);
 }

 const prefersStatic=useSyncExternalStore(subscribePreference,staticPreference,()=>true);
 const effectivePaused=paused||!requested;
 const [tickerPaused,setTickerPaused]=useState(false);
 const [review,setReview]=useState(0);
 const [reviewPaused,setReviewPaused]=useState(false);
 const [reviewMotionRequested,setReviewMotionRequested]=useState(false);
 const effectiveReviewPaused=reviewPaused||(prefersStatic&&!reviewMotionRequested);
 const reviewSection=useRef<HTMLElement>(null);
 const [preview,setPreview]=useState<number|null>(null);
 const previewRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const video=heroVideo.current,section=hero.current;
  if(!video||!section)return;
  let visible=false;
  const sync=()=>{if(visible&&!document.hidden&&!effectivePaused)void video.play().catch(()=>setPaused(true));else video.pause()};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.1});
  observer.observe(section);document.addEventListener('visibilitychange',sync);
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);video.pause()};
 },[effectivePaused,scene.id]);
 useEffect(()=>{
  const elements=root.current?.querySelectorAll<HTMLElement>('[data-mh-reveal]');
  if(!elements||prefersStatic)return;
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}})},{threshold:.1,rootMargin:'0px 0px -8% 0px'});
  const timers=Array.from(elements,element=>window.setTimeout(()=>element.classList.add('is-visible'),1200));
  elements.forEach(element=>observer.observe(element));
  return()=>{observer.disconnect();timers.forEach(window.clearTimeout)};
 },[prefersStatic]);
 useEffect(()=>{
  const section=reviewSection.current;
  if(!section||effectiveReviewPaused)return;
  let visible=false;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting},{threshold:.3});
  observer.observe(section);
  const timer=window.setInterval(()=>{if(visible&&!document.hidden&&!section.contains(document.activeElement)&&!section.matches(':hover'))setReview(value=>(value+1)%reviews.length)},8000);
  return()=>{observer.disconnect();window.clearInterval(timer)};
 },[effectiveReviewPaused]);
 const chooseReview=(index:number)=>{setReview(index);setReviewPaused(true)};
 const movePreview=(event:React.PointerEvent)=>{
  if(prefersStatic||event.pointerType!=='mouse'||!window.matchMedia('(hover: hover) and (min-width: 900px)').matches)return;
  const element=previewRef.current;if(!element)return;
  element.style.left=`${Math.min(window.innerWidth-250,Math.max(20,event.clientX-110))}px`;
  element.style.top=`${Math.min(window.innerHeight-300,Math.max(20,event.clientY-135))}px`;
 };
 const selectedReview=reviews[review];
 const tickerTop=showCredentialAssets?['Minnesota Wild game-night experience','Fox 9 at the State Fair','Live stages']:['Live stages','Personal celebrations','Twin Cities roots'];
 return <div className="mh-home" ref={root}>
  <SiteHeader />
  <main id="main">
   <section id="hero" tabIndex={-1} className="mh-hero" ref={hero} aria-labelledby="mh-title">
    <div className="mh-hero-media"><Image key={still.id} src={still.poster} alt={still.alt} fill priority={still.id==="arena"} unoptimized sizes="100vw" style={{objectPosition:still.position}} onError={()=>{if(scene.id!=="arena")setFailedScene(scene.id)}}/>{scene.id==="arena"&&<video ref={heroVideo} poster="/media/arena-hero-poster.jpg" muted={muted} loop playsInline preload="none" aria-label="DJ YS arena performance film"><source src="/media/arena-hero-original-720.mp4" type="video/mp4" media="(max-width: 767px)"/><source src="/media/arena-hero-original-1080.mp4" type="video/mp4"/><track kind="captions" src="/media/dj-ys-arena-captions.vtt" srcLang="en" label="English"/></video>}</div>
    <div className="mh-hero-wash" aria-hidden="true"/>
    <div className="mh-hero-content">
     <div className="mh-hero-meta mh-mono"><p>Twin Cities · Wedding DJ &amp; emcee</p><p><i/>Available for travel</p></div>
     <h1 id="mh-title" className="mh-hero-title">DJ YS</h1>
     <p className="mh-fixed-line">{editorialCopy?.tagline ?? "I play the room, not the playlist."}</p>
     <div className="mh-hero-journey"><Action href={heroBookingHref(sceneChoice)}>Check your date</Action><a className="mh-secondary" href={sceneChoice ? scene.explore : "#experiences"}>{sceneChoice ? "Explore " + scene.label : "Find your fit"}</a></div>
     <HeroScenePicker active={scene.id} onPick={chooseScene} />
     <p className="mh-hero-credit"><span aria-hidden="true" /> Jordan Townsend <span className="mh-hero-credit-divider" aria-hidden="true">/</span> Minnesota Frost Unity Game DJ</p>
     <div className="mh-hero-bottom"><div className="mh-identity"><p>Make It Happen Entertainment</p><span className="mh-mono">Formerly DJ YoungStar</span></div><p className="mh-hero-summary">{editorialCopy?.intro ?? "Ceremony cues to the last dance. Live mixing and emcee support from Jordan."}</p><div className="mh-hero-actions" hidden={scene.id!=="arena"}><div className="mh-hero-film" role="group" aria-label="Arena film controls"><p id="mh-hero-captions" className="mh-hero-captions" hidden={!captions}>[Arena music and crowd ambience]</p><button className="mh-caption-toggle" type="button" aria-label={captions?'Hide arena captions':'Show arena captions'} aria-pressed={captions} aria-controls="mh-hero-captions" onClick={()=>setCaptions(value=>!value)}>CC</button><button className="mh-sound" type="button" aria-label={muted?'Turn arena film sound on':'Turn arena film sound off'} aria-pressed={!muted} onClick={()=>{setMuted(!muted);setRequested(true);if(heroVideo.current)heroVideo.current.dataset.userPlayIntent='true'}}>{muted?<VolumeX aria-hidden="true"/>:<Volume2 aria-hidden="true"/>}<span>{muted?'Sound off':'Sound on'}</span></button><button className="mh-motion" type="button" aria-label={effectivePaused?'Play hero motion':'Pause hero motion'} aria-pressed={effectivePaused} onClick={()=>{setRequested(true);setPaused(!effectivePaused)}}>{effectivePaused?<Play aria-hidden="true"/>:<Pause aria-hidden="true"/>}</button></div></div></div>
    </div>
   </section>

   <section id="intro" className="mh-intro mh-wrap"><div className="mh-intro-identity"><Image src="/media/reference/dj-ys-logo.png" alt="DJ YS" width={1920} height={1080} unoptimized/><p className="mh-mono">DJ, emcee, music and entertainment.<br/>Twin Cities & beyond.</p></div><div><p className="mh-intro-statement" data-mh-reveal>The home of DJ YS, formerly known as DJ YoungStar. Music for weddings, company celebrations, live stages and the people you bring together. Personal in the planning. <em>Alive</em> in the moment.</p><div className="mh-intro-links"><a href="#about"><span><ArrowDown aria-hidden="true"/></span>Meet DJ YS</a><a href="#rooms">Explore services</a>{hasFieldNotes&&<a href="/blog">Field Notes</a>}</div></div></section>

   <DjysExperienceIndex />

   <section className="mh-tickers" aria-label="DJ YS experience and event formats" data-paused={tickerPaused||prefersStatic}>
    {[tickerTop,['Weddings','Corporate events','Private celebrations','Music & emcee']].map((items,row)=><div className={`mh-ticker mh-ticker-${row}`} key={row}><div className="mh-ticker-track">{[0,1].map(copy=><ul key={copy} aria-hidden={copy===1||undefined}>{items.map(item=><li key={item}>{item}<span aria-hidden="true">◉</span></li>)}</ul>)}</div></div>)}
    {!prefersStatic&&<button type="button" className="mh-ticker-control mh-mono" aria-pressed={tickerPaused} onClick={()=>setTickerPaused(value=>!value)}>{tickerPaused?'Play moving text':'Pause moving text'}</button>}
   </section>

   <section id="about" tabIndex={-1} className="mh-about mh-paper mh-section"><div className="mh-wrap">
    <div className="mh-section-kicker"><Label number="01">About</Label><Image src="/media/reference/dj-ys-logo.png" alt="DJ YS" width={1920} height={1080} unoptimized/></div>
    <h2 className="mh-about-title mh-display" data-mh-reveal><span>Worry less,</span><span>dance more<i>.</i></span></h2>
    <div className="mh-about-grid"><div className="mh-about-photos"><figure className="mh-arena-portrait"><Image src="/media/reference/dj-ys-arena.jpg" alt="DJ YS mixing at the decks with an arena crowd behind him" width={1284} height={1273} unoptimized/><figcaption className="mh-mono">DJ YS / from the arena booth</figcaption></figure><figure className="mh-decks-detail"><Image src="/media/reference/turntables.jpg" alt="DJ YS turntables and laptop prepared for an event" width={1284} height={1138} unoptimized/></figure></div><div className="mh-about-copy"><p className="mh-lead">Make It Happen Entertainment is the home of Jordan Townsend, better known as DJ YS.</p><p>From arena nights to your closest people on the dance floor, Jordan brings the music and emcee presence to meet the moment. The people change. The setting changes. The attention to the room stays the same.</p><p>Your music, audience and important cues shape the plan. The live set follows the energy in front of him, with space for the moments that make an event your own.</p><p className="mh-serif mh-about-note">Your people. Your soundtrack. Your night.</p><dl className="mh-fact-grid"><div><dt>DJ + emcee</dt><dd>Music & microphone</dd></div><div><dt>Twin Cities</dt><dd>Minnesota & beyond</dd></div><div><dt>Weddings</dt><dd>Personal celebrations</dd></div><div><dt>Corporate + live</dt><dd>Programs & stages</dd></div></dl><a href="/about" className="mh-text-link">More about DJ YS <ArrowUpRight aria-hidden="true"/></a></div></div>
   </div></section>

   <section id="rooms" tabIndex={-1} className="mh-services mh-section mh-ink"><div className="mh-wrap">
    <Label number="02">Find your room</Label><div className="mh-services-heading"><h2 className="mh-display" data-mh-reveal>Find your room<sup className="mh-mono">(05)</sup></h2><div><p className="mh-serif">It starts with your people.</p><p>DJ, emcee, lighting and audio, planned around the occasion. Start with your event. We’ll talk through the right fit.</p></div></div>
    <div className="mh-service-list" onPointerLeave={()=>setPreview(null)}>{services.map((service,index)=><a className="mh-service-row" key={service.name} href={service.href} onPointerEnter={event=>{if(!prefersStatic&&event.pointerType==='mouse')setPreview(index);movePreview(event)}} onPointerMove={movePreview} onFocus={()=>setPreview(null)}><span className="mh-mono">0{index+1}</span><h3>{service.name}</h3><div><p>{service.copy}</p><ul>{service.tags.map(tag=><li className="mh-mono" key={tag}>{tag}</li>)}</ul></div><span className="mh-service-arrow"><ArrowUpRight aria-hidden="true"/></span></a>)}</div>
    <div className="mh-service-foot"><p>Planning something different? Tell us about it.</p><Action href="#contact">Check your date</Action></div>
    <nav className="mh-other-worlds" aria-label="More DJ YS experiences"><a href="/sports">Sports & arenas <ArrowUpRight aria-hidden="true"/></a><a href="/live">Nightlife & live <ArrowUpRight aria-hidden="true"/></a><a href="/live-music">Artist performances <ArrowUpRight aria-hidden="true"/></a><a href="/music">Music <ArrowUpRight aria-hidden="true"/></a></nav>
   </div></section>
   <div className="mh-hover-preview" ref={previewRef} data-visible={!prefersStatic&&preview!==null} aria-hidden="true">{preview!==null&&<><Image src={services[preview].image} alt="" fill unoptimized sizes="220px"/><span className="mh-mono">{services[preview].name}</span></>}</div>

   <section id="reels" tabIndex={-1} className="mh-reels mh-wrap"><Label number="03">Reels</Label><div className="mh-reels-heading"><h2 className="mh-display" data-mh-reveal>Live from<br/>the booth</h2><p className="mh-serif">A few real moments.<br/>A feeling you can hear.</p></div><div className="mh-reel-grid"><figure className="mh-reel-wide"><span className="mh-clip-label mh-mono">Clip 01</span><video controls playsInline preload="none" poster="/media/archive/poster-07.webp" aria-label="DJ YS live nightclub performance"><source src="/media/archive/reel-07.mp4" type="video/mp4"/><track kind="captions" src="/media/dj-ys-performance-captions.vtt" srcLang="en" label="English" default/></video><figcaption><span className="mh-mono">Inside the room / live footage</span><a href="/live">Explore live <ArrowUpRight aria-hidden="true"/></a></figcaption><nav className="mh-reel-socials" aria-label="More DJ YS on social media">{socials.map(([name,href],index)=>{const Icon=socialIcons[index];return <a key={name} href={href} target="_blank" rel="noopener noreferrer"><span className="mh-social-icons"><Icon aria-hidden="true"/><ArrowUpRight aria-hidden="true"/></span><span className="mh-social-name">{name}</span><span className="mh-mono">{socialHandles[index]}</span></a>})}</nav></figure><figure className="mh-reel-tall"><span className="mh-clip-label mh-mono">Clip 02</span><video controls playsInline preload="none" poster="/media/weddings/website-select-first-dance-poster.webp" aria-label="A real wedding first dance"><source src="/media/weddings/website-select-first-dance.mp4" type="video/mp4"/></video><figcaption><span className="mh-mono">A wedding moment / supplied footage</span><a href="/weddings">Explore weddings <ArrowUpRight aria-hidden="true"/></a></figcaption></figure></div><div className="mh-reels-footer"><p className="mh-mono">More from DJ YS</p><a className="mh-text-link" href="/music">Watch the archive <ArrowUpRight aria-hidden="true"/></a></div></section>

   <section id="mission" tabIndex={-1} className="mh-mission mh-paper mh-section"><div className="mh-wrap"><Label number="04">Our mission</Label><div className="mh-mission-grid" id="make-it-happen"><p className="mh-mono djys-company-identifier">Make It Happen Entertainment / The company</p><div><h2 className="mh-display" data-mh-reveal>The plan behind the<br/>party<i>.</i></h2><p className="mh-mission-statement mh-serif">Make It Happen Entertainment coordinates DJ and emcee services for weddings and company events. Before the event, we work through the timeline, sound and DJ setup, and handoffs with your venue or planner. On the day, Jordan handles the music and microphone cues, with room to respond to your guests.</p><div className="mh-signature"><Image src="/media/reference/dj-ys-logo.png" alt="" width={1920} height={1080} unoptimized/><div><strong>DJ YS</strong><p className="mh-mono">Make It Happen Entertainment</p></div></div></div><figure><Image src="/media/reference/arena-booth.jpg" alt="The view from the DJ booth over a green-lit arena" width={1284} height={1288} unoptimized/><figcaption className="mh-mono">The view from the booth</figcaption></figure></div><div className="mh-principles">{[['Personality','A set shaped around your audience, your music and the moments that matter. The room leads the way.'],['Preparation','Talk through the timeline, important cues and production details before the first track.'],['Presence','The plan sets the foundation. Live timing, music and emcee presence bring the event together.']].map(([title,copy],index)=><article key={title}><span className="mh-mono">(0{index+1})</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>

   <section id="reviews" ref={reviewSection} tabIndex={-1} className="mh-reviews mh-section mh-ink"><div className="mh-wrap"><Label number="05">From a real event</Label><div className="mh-reviews-heading"><h2 className="mh-display" data-mh-reveal>In their<br/>words</h2><div className="mh-review-controls" hidden={reviews.length === 1}><span className="mh-mono">0{review+1} / 0{reviews.length}</span><button type="button" aria-label="Previous review" onClick={()=>chooseReview((review+reviews.length-1)%reviews.length)}><ArrowLeft aria-hidden="true"/></button><button type="button" aria-label="Next review" onClick={()=>chooseReview((review+1)%reviews.length)}><ArrowRight aria-hidden="true"/></button><button type="button" aria-label={effectiveReviewPaused?'Play review rotation':'Pause review rotation'} aria-pressed={effectiveReviewPaused} onClick={()=>{setReviewMotionRequested(true);setReviewPaused(!effectiveReviewPaused)}}>{effectiveReviewPaused?<Play aria-hidden="true"/>:<Pause aria-hidden="true"/>}</button></div></div><div className="mh-review-progress" hidden={reviews.length === 1} aria-label="Choose feedback">{reviews.map((item,index)=><button key={item.event} type="button" aria-label={`Show ${item.event.toLowerCase()} feedback`} aria-pressed={review===index} onClick={()=>chooseReview(index)}/>)}</div><div className="mh-review-copy" aria-live={effectiveReviewPaused?'polite':'off'} aria-atomic="true"><p className="mh-mono">{selectedReview.kind}</p><p className="mh-review-quote mh-serif">{selectedReview.heading}</p><div className="mh-review-detail"><p>{selectedReview.summary}</p><div><span className="mh-mono">Feedback from</span><h3>{selectedReview.event}</h3><p>{selectedReview.detail}</p><a href={selectedReview.source} target="_blank" rel="noopener noreferrer">{selectedReview.label} <ArrowUpRight aria-hidden="true"/></a></div></div></div></div></section>

   <DjysCareerTimeline />
   <section id="contact" tabIndex={-1} className="mh-contact mh-section"><div className="mh-wrap"><Label number="06">Let’s talk about your event</Label><h2 className="mh-contact-title mh-display" data-mh-reveal><span>Let’s make</span><span>it happen.</span></h2><div className="mh-contact-grid"><aside><p className="mh-lead">Tell us about your date, your venue and your crowd. The details can still be taking shape.</p><p className="mh-contact-note">Every inquiry is reviewed personally. Sending your details does not reserve a date or set a price.</p><div className="mh-contact-links"><p className="mh-mono">Explore the experience</p><a href="/weddings">Weddings <ArrowUpRight aria-hidden="true"/></a><a href="/corporate-events">Corporate events <ArrowUpRight aria-hidden="true"/></a><a href="/booking">Open the booking page <ArrowUpRight aria-hidden="true"/></a></div><p className="mh-mono">Follow DJ YS</p><nav className="mh-socials" aria-label="Official DJ YS social channels">{socials.map(([name,href])=><a key={name} href={href} target="_blank" rel="noopener noreferrer">{name} <ArrowUpRight aria-hidden="true"/></a>)}</nav><p className="mh-mono mh-location">Serving Twin Cities · Available for travel</p></aside><div className="mh-contact-form"><AvailabilityForm presentation="continuous" showCredentialAssets={showCredentialAssets}/></div></div></div></section>
  </main>
  <footer className="mh-footer"><div className="mh-wrap"><div className="mh-footer-grid"><div><Image className="mh-footer-logo" src="/media/mih-demo-logo.png" alt="Make It Happen Entertainment" width={1658} height={1425} unoptimized/><p>Home of DJ YS, formerly DJ YoungStar. Music, emcee presence and personal planning for your next room.</p></div><nav aria-label="Explore this page"><p className="mh-mono">Explore</p>{anchors.map(([name,id])=><a key={id} href={`#${id}`}>{name}</a>)}</nav><nav aria-label="Event experiences"><p className="mh-mono">Your occasion</p>{[['Sports','/sports'],['Weddings','/weddings'],['Corporate','/corporate-events'],['Live','/live'],['Music','/music'],['Press','/press']].map(([name,href])=><a key={href} href={href}>{name}</a>)}</nav><nav aria-label="Follow DJ YS"><p className="mh-mono">Follow</p>{socials.map(([name,href])=><a key={name} href={href} target="_blank" rel="noopener noreferrer">{name} <ArrowUpRight aria-hidden="true"/></a>)}</nav></div><p className="mh-footer-title" aria-label="Two worlds. One standard.">TWO WORLDS. ONE STANDARD.</p><div className="mh-footer-bottom"><p>© {new Date().getFullYear()} Make It Happen Entertainment</p><nav aria-label="Legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/accessibility">Accessibility</a></nav><a href="#hero">Back to top <ArrowUp aria-hidden="true"/></a></div></div></footer>
 </div>;
}
