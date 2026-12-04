'use client';
import { DjysCareerTimeline } from "./DjysCareerTimeline";
import { DjysExperienceIndex } from "./DjysExperienceIndex";
/* eslint-disable @next/next/no-html-link-for-pages -- public Vinext journeys use full-document links. */
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, ArrowRight, ArrowLeft, ArrowDown, ArrowUp, Pause, Play, Volume2, VolumeX, Camera, Video, Users, Music2 } from 'lucide-react';
import { AvailabilityForm } from './AvailabilityForm';
import { SiteHeader } from './SiteHeader';
import { HeroScenePicker } from './HeroScenePicker';
import { RoomCutTransition } from './RoomCutTransition';
import { bookingKindLabels, type BookingKind } from '@/lib/booking-decision';
import { bookingPath, eventHeroScene } from '@/lib/voice-booking-actions';
import { heroScenes, heroBookingHref, heroSceneEyebrow, nextHeroScene, type HeroScene } from '@/lib/djys-hero-scenes';

const HeroDecisionAssist = dynamic(() => import('./BookingDecisionAssist').then(module => module.BookingDecisionAssist));
const EveHeroConcierge = dynamic(() => import('./eve/EveHeroConcierge').then(module => module.EveHeroConcierge), { ssr: false });
const VoiceBookingPreview = dynamic(() => import('./VoiceBookingPreview').then(module => module.VoiceBookingPreview), { ssr: false });

const anchors = [['About','about'],['Experiences','experiences'],['Reels','reels'],['Mission','mission'],['Reviews','reviews'],['Contact','contact']];
const socials = [['Instagram','https://www.instagram.com/dj_ys/'],['TikTok','https://www.tiktok.com/@dj_ys'],['YouTube','https://www.youtube.com/djyoungstar651'],['Facebook','https://www.facebook.com/YoungStar651']];
const socialHandles = ['@dj_ys','@dj_ys','djyoungstar651','YoungStar651'];
const socialIcons = [Camera,Music2,Video,Users];
const reviews = [
 {heading:'“A great thought partner”',summary:'Leila K. highlighted the planning conversations, music for guests of different ages and tastes, and an energetic dance floor to close the gala.',event:'MN Opera gala',detail:'Leila K. · July 11, 2022',source:'https://www.thebash.com/eventdj/djyoungstar',label:'Read the published review',kind:'Published review'},
];

function Label({number,children}:{number:string;children:React.ReactNode}) { return <p className="mh-label"><span>({number})</span><i aria-hidden="true"/>{children}</p>; }
function Action({href,children,dark=false}:{href:string;children:React.ReactNode;dark?:boolean}) { return <a className={`mh-action${dark?' mh-action-dark':''}`} href={href}>{children}<span><ArrowUpRight aria-hidden="true"/></span></a>; }
function staticPreference(){return window.matchMedia('(prefers-reduced-motion: reduce)').matches||Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)}
function subscribePreference(update:()=>void){const media=window.matchMedia('(prefers-reduced-motion: reduce)');media.addEventListener('change',update);return()=>media.removeEventListener('change',update)}

export function MIHReferenceHome({showCredentialAssets,editorialCopy,hasFieldNotes,voicePreview,evePreview}:{showCredentialAssets:boolean;editorialCopy?:{tagline:string;intro:string};hasFieldNotes?:boolean;voicePreview?:boolean;evePreview?:boolean}){
 const heroVideo=useRef<HTMLVideoElement>(null);
 const hero=useRef<HTMLElement>(null);
 const root=useRef<HTMLDivElement>(null);
 const [paused,setPaused]=useState(false);
 const [muted,setMuted]=useState(true);
 const [captions,setCaptions]=useState(false);
 const [captionText,setCaptionText]=useState('');
 const [requested,setRequested]=useState(false);
 const [filmError,setFilmError]=useState(false);
 const [duration,setDuration]=useState(0);
 const [playhead,setPlayhead]=useState(0);
 const [sceneChoice,setSceneChoice]=useState<HeroScene|null>(null);
 const [routingEvent,setRoutingEvent]=useState<BookingKind|null>(null);
 const [activeScene,setActiveScene]=useState<HeroScene>(heroScenes[0].id);
 const [failedScene,setFailedScene]=useState<HeroScene|null>(null);
 const [cut,setCut]=useState<{id:number; poster:string; position:string}|null>(null);
 const cutId=useRef(0);
 const scene=heroScenes.find(s=>s.id===activeScene)??heroScenes[0];
 const still=failedScene===scene.id ? heroScenes[1] : scene;
 function switchScene(id:HeroScene) {
  if(id===activeScene)return;
  if(!prefersStatic) setCut({id:++cutId.current,poster:still.poster,position:still.position});
  heroVideo.current?.pause();
  setFailedScene(null);setFilmError(false);setDuration(0);setPlayhead(0);setCaptionText('');
  setActiveScene(id);
 }
 function chooseScene(id:HeroScene) {
  switchScene(id);setSceneChoice(id);setRoutingEvent(null);
 }
 function chooseRoutingEvent(kind:BookingKind) {
  const next=eventHeroScene(kind);
  if(next) chooseScene(next);
  setRoutingEvent(kind);
 }
 function advanceScene() {
  if(effectivePaused||sceneChoice!==null)return;
  setSceneChoice(null);switchScene(nextHeroScene(activeScene));
 }
 const prefersStatic=useSyncExternalStore(subscribePreference,staticPreference,()=>true);
 const effectivePaused=paused||(prefersStatic&&!requested);
 const [tickerPaused,setTickerPaused]=useState(false);
 const [review,setReview]=useState(0);
 const [reviewPaused,setReviewPaused]=useState(false);
 const [reviewMotionRequested,setReviewMotionRequested]=useState(false);
 const effectiveReviewPaused=reviewPaused||(prefersStatic&&!reviewMotionRequested);
 const reviewSection=useRef<HTMLElement>(null);
 useEffect(()=>{
  const video=heroVideo.current,section=hero.current;
  if(!video||!section)return;
  let visible=false;
  let disposed=false;
  const sync=()=>{
   if(visible&&!document.hidden&&!effectivePaused)void video.play().catch((error:DOMException)=>{
    if(disposed||video!==heroVideo.current||error.name==='AbortError')return;
    if(error.name==='NotAllowedError')setPaused(true);
    else if(video.error)setFilmError(true);
   });
   else video.pause();
  };
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.1});
  observer.observe(section);document.addEventListener('visibilitychange',sync);
  return()=>{disposed=true;observer.disconnect();document.removeEventListener('visibilitychange',sync);video.pause()};
 },[effectivePaused,scene.id]);
 useEffect(()=>{
  const track=heroVideo.current?.textTracks[0];
  if(!track)return;
  const syncCaption=()=>setCaptionText(Array.from(track.activeCues??[]).map(cue=>(cue as VTTCue).text).join(' '));
  // TextTrack is a browser media API whose mode is intentionally mutable.
  // eslint-disable-next-line react-hooks/immutability
  track.mode=captions&&!effectivePaused&&!filmError?'hidden':'disabled';
  track.addEventListener('cuechange',syncCaption);
  syncCaption();
  return()=>track.removeEventListener('cuechange',syncCaption);
 },[captions,effectivePaused,filmError,scene.id]);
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
 const selectedReview=reviews[review];
 const tickerTop=showCredentialAssets?['Minnesota Wild game-night experience','Fox 9 at the State Fair','Live stages']:['Live stages','Personal celebrations','Twin Cities roots'];
 return <div className="mh-home" ref={root}>
  <SiteHeader />
  <main id="main">
   <section id="hero" tabIndex={-1} className="mh-hero" data-hero-room={scene.id} ref={hero} aria-labelledby="mh-title">
    <div className="mh-hero-media">
     <Image key={still.id} src={still.poster} alt={still.alt} fill priority={still.id==="arena-promo"} unoptimized sizes="100vw" style={{objectPosition:still.position}} onError={()=>{if(scene.id!=="arena")setFailedScene(scene.id)}}/>
     <video key={scene.id}
      ref={heroVideo} poster={scene.poster} muted={muted} playsInline loop={sceneChoice!==null} preload={effectivePaused?'none':'metadata'}
      hidden={(prefersStatic&&!requested)||filmError} aria-label={scene.label+' performance film'}
      data-hero-scene={scene.id} style={{objectPosition:scene.position}}
      onLoadedMetadata={({currentTarget})=>setDuration(Number.isFinite(currentTarget.duration)?currentTarget.duration:0)}
      onTimeUpdate={({currentTarget})=>setPlayhead(currentTarget.currentTime)}
      onEnded={advanceScene}
      onCanPlay={({currentTarget})=>{if(currentTarget===heroVideo.current)setFilmError(false)}}
      onError={({currentTarget})=>{if(currentTarget===heroVideo.current&&currentTarget.error&&currentTarget.readyState<2){setFilmError(true);setPaused(true)}}}>
      {'mobileVideo' in scene&&<source src={scene.mobileVideo} type="video/mp4" media="(max-width: 767px)"/>}
      <source src={scene.video} type="video/mp4"/>
      {'captions' in scene&&<track kind="captions" src={scene.captions} srcLang="en" label="English"/>}
     </video>
     {cut&&!prefersStatic&&<RoomCutTransition key={cut.id} cut={cut.id} poster={cut.poster} position={cut.position} onComplete={id=>setCut(current=>current?.id===id?null:current)} />}
    </div>
    <div className="mh-hero-wash" aria-hidden="true"/>
    <div className="mh-hero-content">
     <div className="mh-hero-main">
      <p className="mh-hero-meta mh-mono">{heroSceneEyebrow(sceneChoice)}</p>
      <h1 id="mh-title" className="mh-hero-title">DJ YS</h1>
      <p className="mh-fixed-line">{editorialCopy?.tagline ?? "I play the room, not the playlist."}</p>
      <p className="mh-hero-credit"><span aria-hidden="true" /> Jordan Townsend <span className="mh-hero-credit-divider" aria-hidden="true">/</span> Minnesota Frost Unity Game DJ</p>
      <div className="mh-hero-journey"><Action href={routingEvent ? bookingPath(routingEvent) : heroBookingHref(sceneChoice)}>Check your date</Action><a className="mh-secondary" href={sceneChoice ? scene.explore : "#experiences"}>{sceneChoice ? "Explore " + scene.label : "Find your fit"}<ArrowDown aria-hidden="true"/></a></div>
     </div>
     <div className="mh-hero-bottom">
      <HeroScenePicker active={scene.id} onPick={chooseScene} />
      <div className="mh-hero-actions" >
       <div className="mh-hero-film" role="group" aria-label="Hero film controls">
        <p id="mh-hero-captions" className="mh-hero-captions" hidden={!captions||effectivePaused||!captionText}>{captionText}</p>
        {filmError ? <div className="mh-film-error"><p role="status">Film unavailable.</p><button type="button" className="mh-film-retry" onClick={()=>{
         heroVideo.current?.load();setFilmError(false);setPaused(false);setRequested(true);
        }}>Retry film</button></div> : <>
         <p className="mh-film-label mh-mono">{scene.label} · {heroScenes.findIndex(s=>s.id===scene.id)+1}/{heroScenes.length}</p>
         <button className="mh-motion" type="button" aria-label={effectivePaused?'Play hero motion':'Pause hero motion'} aria-pressed={!effectivePaused} onClick={()=>{setRequested(true);setPaused(!effectivePaused)}}>{effectivePaused?<Play aria-hidden="true"/>:<Pause aria-hidden="true"/>}</button>
         <button className="mh-sound" type="button" aria-label={muted?'Turn hero film sound on':'Turn hero film sound off'} aria-pressed={!muted} onClick={()=>{
          setMuted(!muted);setRequested(true);
          if(heroVideo.current){
           heroVideo.current.dataset.userPlayIntent='true';
           heroVideo.current.muted=!muted;
           if(muted){setPaused(false);void heroVideo.current.play().catch(()=>setPaused(true));}
          }
         }}>{muted?<VolumeX aria-hidden="true"/>:<Volume2 aria-hidden="true"/>}<span>{muted?'Sound off':'Sound on'}</span></button>
         {'captions' in scene&&<button className="mh-caption-toggle" type="button" aria-label={captions?'Hide arena captions':'Show arena captions'} aria-pressed={captions} aria-controls="mh-hero-captions" onClick={()=>setCaptions(value=>!value)}>CC</button>}
         {duration>0&&<input className="mh-film-progress" type="range" aria-label="Seek hero film" min={0} max={duration} step={0.1} value={Math.min(playhead,duration)} onChange={event=>{
          const time=event.currentTarget.valueAsNumber;
          if(heroVideo.current){heroVideo.current.currentTime=time;setPlayhead(time);}
         }}/>}
        </>}
       </div>
      {sceneChoice!==null&&<button className="mh-film-retry mh-mono" type="button" onClick={()=>setSceneChoice(null)}>Resume sequence</button>}
      </div>
     </div>
    </div>
   </section>

   <section className="mh-hero-guide" aria-label="Event planning help">
    <div className="mh-guide-intro">
     <p className="mh-mono">THE RIGHT ROOM</p>
     <h2>Tell us what you’re planning.</h2>
    </div>
    <div className="mh-guide-controls">
       {evePreview&&<EveHeroConcierge onScene={chooseScene} />}
       {evePreview
        ? <details className="mh-guide-fallback"><summary>Find a booking path without chat</summary><HeroDecisionAssist variant="hero" onRoute={chooseRoutingEvent} /></details>
        : <HeroDecisionAssist variant="hero" onRoute={chooseRoutingEvent} />}
       {voicePreview&&<VoiceBookingPreview onScene={chooseScene} />}
       <p className="mh-hero-route-status" aria-live="polite">{routingEvent ? 'Booking path: '+bookingKindLabels[routingEvent] : ''}</p>
    </div>
   </section>

   <section id="intro" className="mh-intro mh-wrap">
    <div className="mh-intro-identity"><p className="mh-mono">Jordan Townsend<br/>Formerly DJ YoungStar<br/>Twin Cities &amp; beyond</p></div>
    <div><p className="mh-intro-statement" data-mh-reveal>{editorialCopy?.intro ?? <>From the arena booth to the first dance, I build the set around <em>the people in the room.</em></>}</p><div className="mh-intro-links"><a href="/about">Meet DJ YS <ArrowUpRight aria-hidden="true"/></a><a href="/make-it-happen">Make It Happen Entertainment <ArrowUpRight aria-hidden="true"/></a>{hasFieldNotes&&<a href="/blog">Field Notes <ArrowUpRight aria-hidden="true"/></a>}</div></div>
   </section>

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

   <section id="rooms" tabIndex={-1} className="mh-services mh-section mh-ink djys-private-events"><div className="mh-wrap">
    <Label number="02">Private events</Label>
    <div className="mh-services-heading"><h2 className="mh-display" data-mh-reveal>Private celebrations<i>.</i></h2><div><p>Birthdays, family parties, school dances and proms. Tell us what you want the room to feel like, and we’ll talk through the music and timing.</p><a className="mh-text-link" href="/booking?event=private">Plan a private event <ArrowUpRight aria-hidden="true"/></a></div></div>
   </div></section>

   <section id="reels" tabIndex={-1} className="mh-reels mh-wrap"><Label number="03">Reels</Label><div className="mh-reels-heading"><h2 className="mh-display" data-mh-reveal>Live from<br/>the booth</h2><p className="mh-serif">A few real moments.<br/>A feeling you can hear.</p></div><div className="mh-reel-grid"><figure className="mh-reel-wide"><span className="mh-clip-label mh-mono">Clip 01</span><video controls playsInline preload="none" poster="/media/archive/poster-07.webp" aria-label="DJ YS live nightclub performance"><source src="/media/archive/reel-07.mp4" type="video/mp4"/><track kind="captions" src="/media/dj-ys-performance-captions.vtt" srcLang="en" label="English" default/></video><figcaption><span className="mh-mono">Inside the room / live footage</span><a href="/live">Explore live <ArrowUpRight aria-hidden="true"/></a></figcaption><nav className="mh-reel-socials" aria-label="More DJ YS on social media">{socials.map(([name,href],index)=>{const Icon=socialIcons[index];return <a key={name} href={href} target="_blank" rel="noopener noreferrer"><span className="mh-social-icons"><Icon aria-hidden="true"/><ArrowUpRight aria-hidden="true"/></span><span className="mh-social-name">{name}</span><span className="mh-mono">{socialHandles[index]}</span></a>})}</nav></figure><figure className="mh-reel-tall"><span className="mh-clip-label mh-mono">Clip 02</span><video controls playsInline preload="none" poster="/media/weddings/website-select-first-dance-poster.webp" aria-label="A real wedding first dance"><source src="/media/weddings/website-select-first-dance.mp4" type="video/mp4"/></video><figcaption><span className="mh-mono">A wedding moment / supplied footage</span><a href="/weddings">Explore weddings <ArrowUpRight aria-hidden="true"/></a></figcaption></figure></div><div className="mh-reels-footer"><p className="mh-mono">More from DJ YS</p><a className="mh-text-link" href="/music">Watch the archive <ArrowUpRight aria-hidden="true"/></a></div></section>

   <section id="mission" tabIndex={-1} className="mh-mission mh-paper mh-section"><div className="mh-wrap"><Label number="04">Our mission</Label><div className="mh-mission-grid" id="make-it-happen"><p className="mh-mono djys-company-identifier">Make It Happen Entertainment / The company</p><div><h2 className="mh-display" data-mh-reveal>The plan behind the<br/>party<i>.</i></h2><p className="mh-mission-statement mh-serif">Make It Happen Entertainment coordinates DJ and emcee services for weddings and company events. Before the event, we work through the timeline, sound and DJ setup, and handoffs with your venue or planner. On the day, Jordan handles the music and microphone cues, with room to respond to your guests.</p><div className="mh-signature"><Image src="/media/reference/dj-ys-logo.png" alt="" width={1920} height={1080} unoptimized/><div><strong>DJ YS</strong><p className="mh-mono">Make It Happen Entertainment</p></div></div></div><figure><Image src="/media/reference/arena-booth.jpg" alt="The view from the DJ booth over a green-lit arena" width={1284} height={1288} unoptimized/><figcaption className="mh-mono">The view from the booth</figcaption></figure></div><div className="mh-principles">{[['Personality','A set shaped around your audience, your music and the moments that matter. The room leads the way.'],['Preparation','Talk through the timeline, important cues and production details before the first track.'],['Presence','The plan sets the foundation. Live timing, music and emcee presence bring the event together.']].map(([title,copy],index)=><article key={title}><span className="mh-mono">(0{index+1})</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>

   <section id="reviews" ref={reviewSection} tabIndex={-1} className="mh-reviews mh-section mh-ink"><div className="mh-wrap"><Label number="05">From a real event</Label><div className="mh-reviews-heading"><h2 className="mh-display" data-mh-reveal>In their<br/>words</h2><div className="mh-review-controls" hidden={reviews.length === 1}><span className="mh-mono">0{review+1} / 0{reviews.length}</span><button type="button" aria-label="Previous review" onClick={()=>chooseReview((review+reviews.length-1)%reviews.length)}><ArrowLeft aria-hidden="true"/></button><button type="button" aria-label="Next review" onClick={()=>chooseReview((review+1)%reviews.length)}><ArrowRight aria-hidden="true"/></button><button type="button" aria-label={effectiveReviewPaused?'Play review rotation':'Pause review rotation'} aria-pressed={effectiveReviewPaused} onClick={()=>{setReviewMotionRequested(true);setReviewPaused(!effectiveReviewPaused)}}>{effectiveReviewPaused?<Play aria-hidden="true"/>:<Pause aria-hidden="true"/>}</button></div></div><div className="mh-review-progress" hidden={reviews.length === 1} aria-label="Choose feedback">{reviews.map((item,index)=><button key={item.event} type="button" aria-label={`Show ${item.event.toLowerCase()} feedback`} aria-pressed={review===index} onClick={()=>chooseReview(index)}/>)}</div><div className="mh-review-copy" aria-live={effectiveReviewPaused?'polite':'off'} aria-atomic="true"><p className="mh-mono">{selectedReview.kind}</p><p className="mh-review-quote mh-serif">{selectedReview.heading}</p><div className="mh-review-detail"><p>{selectedReview.summary}</p><div><span className="mh-mono">Feedback from</span><h3>{selectedReview.event}</h3><p>{selectedReview.detail}</p><a href={selectedReview.source} target="_blank" rel="noopener noreferrer">{selectedReview.label} <ArrowUpRight aria-hidden="true"/></a></div></div></div></div></section>

   <DjysCareerTimeline />
   <section id="contact" tabIndex={-1} className="mh-contact mh-section"><div className="mh-wrap"><Label number="06">Let’s talk about your event</Label><h2 className="mh-contact-title mh-display" data-mh-reveal><span>Let’s make</span><span>it happen.</span></h2><div className="mh-contact-grid"><aside><p className="mh-lead">Tell us about your date, your venue and your crowd. The details can still be taking shape.</p><p className="mh-contact-note">Every inquiry is reviewed personally. Sending your details does not reserve a date or set a price.</p><div className="mh-contact-links"><p className="mh-mono">Explore the experience</p><a href="/weddings">Weddings <ArrowUpRight aria-hidden="true"/></a><a href="/corporate-events">Corporate events <ArrowUpRight aria-hidden="true"/></a><a href="/booking">Open the booking page <ArrowUpRight aria-hidden="true"/></a></div><p className="mh-mono">Follow DJ YS</p><nav className="mh-socials" aria-label="Official DJ YS social channels">{socials.map(([name,href])=><a key={name} href={href} target="_blank" rel="noopener noreferrer">{name} <ArrowUpRight aria-hidden="true"/></a>)}</nav><p className="mh-mono mh-location">Serving Twin Cities · Available for travel</p></aside><div className="mh-contact-form"><AvailabilityForm presentation="continuous" showCredentialAssets={showCredentialAssets}/></div></div></div></section>
  </main>
  <footer className="mh-footer"><div className="mh-wrap"><div className="mh-footer-grid"><div><Image className="mh-footer-logo" src="/media/mih-demo-logo.png" alt="Make It Happen Entertainment" width={1658} height={1425} unoptimized/><p>Home of DJ YS, formerly DJ YoungStar. Music, emcee presence and personal planning for your next room.</p></div><nav aria-label="Explore this page"><p className="mh-mono">Explore</p>{anchors.map(([name,id])=><a key={id} href={`#${id}`}>{name}</a>)}</nav><nav aria-label="Event experiences"><p className="mh-mono">Your occasion</p>{[['Sports','/sports'],['Weddings','/weddings'],['Corporate','/corporate-events'],['Live','/live'],['Music','/music'],['Press','/press'],['Make It Happen','/make-it-happen']].map(([name,href])=><a key={href} href={href}>{name}</a>)}</nav><nav aria-label="Follow DJ YS"><p className="mh-mono">Follow</p>{socials.map(([name,href])=><a key={name} href={href} target="_blank" rel="noopener noreferrer">{name} <ArrowUpRight aria-hidden="true"/></a>)}</nav></div><p className="mh-footer-title" aria-label="Two worlds. One standard.">TWO WORLDS. ONE STANDARD.</p><div className="mh-footer-bottom"><p>© {new Date().getFullYear()} Make It Happen Entertainment</p><nav aria-label="Legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/accessibility">Accessibility</a></nav><a href="#hero">Back to top <ArrowUp aria-hidden="true"/></a></div></div></footer>
 </div>;
}
