'use client';
/* eslint-disable @next/next/no-html-link-for-pages -- full-document navigation is intentional in Vinext. */
import Image from 'next/image';
import { DemoEntrance } from './DemoEntrance';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, ArrowDown, ArrowLeft, ArrowRight, Plus, Minus, Pause, Play } from 'lucide-react';
import { Reveal, useNomaMotion } from './NomaMotion';
import { ScrollController } from './ScrollController';
import { CredentialMarquee } from './CredentialMarquee';
import { MonogramReveal } from './MonogramReveal';
import { AvailabilityForm } from './AvailabilityForm';

const sources = [
 {source:'Instagram / behind the scenes',title:'Inside a Wild game night.',href:'https://www.instagram.com/dj_ys/reel/CRrRRzFBZAd/'},
 {source:'Stadium DJ of the Week',title:'The room behind the role.',href:'https://sportplaylists.com/stadium-dj-of-the-week-71-jordan-townsend-minnesota-wild/'},
 {source:'Make It Happen Entertainment',title:'The full first-party story.',href:'https://www.makeithappenentllc.com/'},
 {source:'MicDrop Entertainment',title:'Talent and booking history.',href:'https://www.micdropentertainment.com/talent-content/dj-ys'},
];
const socials=[['Instagram','https://www.instagram.com/dj_ys/'],['TikTok','https://www.tiktok.com/@dj_ys'],['YouTube','https://www.youtube.com/djyoungstar651'],['Facebook','https://www.facebook.com/YoungStar651']];
const faqs=[
 ['How do I check my date?','Send the date, location, and a little about your event. Jordan reviews the details personally. An inquiry starts a conversation; it does not reserve or confirm a date.'],
 ['Can we help shape the music?','Absolutely. Share the songs, genres, cultural moments, and do-not-play list that matter to you. The plan sets the direction; reading the room shapes the set.'],
 ['Do you play more than weddings?','Yes. Explore sports and arena events, corporate programs, artist performances, nightlife, galas, and private celebrations. Each room calls for a different approach.'],
 ['How is pricing determined?','Your event, schedule, location, and production needs shape the proposal. Send the details to discuss scope and pricing directly.'],
 ['What happens after we inquire?','Jordan reviews the fit and talks through your plans. The next step is a proposal and agreed booking arrangements. Planning then covers the music, timeline, and important cues.'],
];
function Label({number,children}:{number:string;children:React.ReactNode}){return <p className="nm-label"><span>({number})</span>{children}</p>}
function LinkArrow({href,children}:{href:string;children:React.ReactNode}){return <a className="nm-link" href={href}>{children}<span><ArrowUpRight aria-hidden="true"/></span></a>}

function prefersStaticMotion(){return window.matchMedia('(prefers-reduced-motion: reduce)').matches||Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)}
function subscribeMotionPreference(update:()=>void){
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const connection=(navigator as Navigator & {connection?:EventTarget & {saveData?:boolean}}).connection;
 motion.addEventListener('change',update);connection?.addEventListener('change',update);
 return()=>{motion.removeEventListener('change',update);connection?.removeEventListener('change',update)};
}

export function NomaJourney({showCredentialAssets}:{showCredentialAssets:boolean}){
 const [frame,setFrame]=useState(0);
 const [paused,setPaused]=useState(false);
 const heroVideo=useRef<HTMLVideoElement>(null);
 const heroVisible=useRef(false);
 const [motionRequested,setMotionRequested]=useState(false);
 const prefersStatic=useSyncExternalStore(subscribeMotionPreference,prefersStaticMotion,()=>false);
 const effectivePaused=paused||(prefersStatic&&!motionRequested);
 const [service,setService]=useState(0);
 const [process,setProcess]=useState(0);
 const [faq,setFaq]=useState<number|null>(0);
 const root=useRef<HTMLDivElement>(null);
 const frames=[
  {src:'/media/arena-hero-poster.jpg',video:'/media/arena-hero-original-1080.mp4',alt:'DJ YS at the arena booth',label:'Sports & arenas',position:'center 42%',brand:'djys',href:'/sports',cta:'Explore sports & arenas',script:'The big room.',copy:'Music on cue. Energy in the stands.',note:'DJ YS / Sports & arenas'},
  {src:'/media/generated-wedding/illustrative-wedding-couple-portrait-1280.webp',video:'',alt:'AI-generated wedding concept: a couple in a warmly lit reception room',label:'Weddings',position:'70% 40%',brand:'mih',href:'/weddings',cta:'Explore weddings',script:'Your people. Your night.',copy:'Worry less. Dance more.',note:'Make It Happen Entertainment / Weddings · Illustrative wedding creative'},
  {src:'/media/redesign/corporate-ces-wide-1280.webp',video:'',alt:'DJ YS performing in a blue-lit exhibition booth beneath TCL signage',label:'Corporate & brand events',position:'center 45%',brand:'mih',href:'/corporate-events',cta:'Explore corporate events',script:'Make the room move.',copy:'A clear program. An unforgettable feeling.',note:'Make It Happen Entertainment / Corporate & brand events'},
  {src:'/media/field-notes/packed-club.webp',video:'',alt:'A packed nightclub crowd facing the DJ booth',label:'Nightlife & live',position:'center 40%',brand:'djys',href:'/live',cta:'Explore nightlife & live',script:'After dark.',copy:'Read the crowd. Follow the energy.',note:'DJ YS / Nightlife & live'},
 ];
 const currentFrame=frames[frame];
 const rooms=[
  {name:'Sports & arenas.',tag:'The big room',href:'/sports',copy:'Music on cue. Energy in the stands. An instinct for the moment the whole building feels.',list:['Game-night energy','Production cues','Live crowd response']},
  {name:'Weddings.',tag:'Make It Happen Entertainment',href:'/weddings',copy:'Your people, your story, your soundtrack. Thoughtful planning meets a dance floor that feels like you.',list:['Personal music direction','Ceremony and reception planning','Introductions and key moments']},
  {name:'Corporate & special.',tag:'Your brand. His instinct.',href:'/corporate-events',copy:'A set that fits the audience and serves the program. From the opening welcome to the final celebration.',list:['Brand and audience fit','Run-of-show coordination','Galas and company celebrations']},
  {name:'Artists & live.',tag:'On stage. In the moment.',href:'/live-music',copy:'Stage presence, live timing, and a set shaped by the artist and the crowd in front of him.',list:['Artist performances','Festival stages','Live music events']},
  {name:'Nightlife & private.',tag:'After dark',href:'/live',copy:'The familiar track at the perfect moment. The unexpected turn that takes the room with it.',list:['Clubs and nightlife','Private celebrations','Room-led open-format sets']},
 ];
 const steps=[
  {name:'The conversation.',copy:'Send your date, your setting, and the feeling you want. Start with what matters to you.',details:['Event type and date','Venue and audience','Music and atmosphere']},
  {name:'The plan.',copy:'Talk through the fit, scope, and proposal. Agree the booking arrangements before a date is confirmed.',details:['A personal fit review','Scope and proposal','Agreed booking arrangements']},
  {name:'The details.',copy:'Build the timeline and music direction together. Make space for the moments that cannot be missed.',details:['Music preferences','Timeline and key cues','Venue coordination']},
  {name:'The moment.',copy:'The preparation is done. Jordan reads the room, follows the energy, and brings the night to life.',details:['Live crowd instinct','The right track, on cue','Your people in the moment']},
 ];
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
  if(paused||((media.matches||saveData)&&!motionRequested))return;
  const timer=window.setInterval(()=>{if(!document.hidden&&heroVisible.current)setFrame(v=>(v+1)%4)},8000);
  const stop=()=>{if(media.matches&&!motionRequested)window.clearInterval(timer)};
  media.addEventListener('change',stop);
  return()=>{window.clearInterval(timer);media.removeEventListener('change',stop)};
 },[paused,motionRequested,prefersStatic]);
 useEffect(()=>{
  const video=heroVideo.current;
  if(!video)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
  const hero=root.current?.querySelector<HTMLElement>('.nm-hero');
  let intersects=false;
  const sync=()=>{
   // The sticky hero can remain intersecting while later chapters cover it.
   const rootTop=root.current?.getBoundingClientRect().top??0;
   heroVisible.current=intersects&&Boolean(hero)&&rootTop+(hero?.offsetHeight??0)>0;
   if(frame===0&&!paused&&heroVisible.current&&!document.hidden&&(motionRequested||(!reduced.matches&&!saveData)))void video.play().catch(()=>{});else video.pause();
  };
  const observer=new IntersectionObserver(([entry])=>{intersects=entry.isIntersecting;sync()},{threshold:0});
  if(hero)observer.observe(hero);
  sync();reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);window.addEventListener('scroll',sync,{passive:true});
  return()=>{observer.disconnect();reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);window.removeEventListener('scroll',sync);video.pause()};
 },[frame,paused,motionRequested,prefersStatic]);
 useNomaMotion(root,setProcess);
 const chooseProcess=(index:number)=>{
  setProcess(index);
  const section=root.current?.querySelector<HTMLElement>('.nm-process');
  if(section && window.matchMedia('(min-width:1001px) and (prefers-reduced-motion: no-preference)').matches){
   const top=section.getBoundingClientRect().top+window.scrollY;
   window.scrollTo({top:top+(section.offsetHeight-window.innerHeight)*(index+.2)/4,behavior:'smooth'});
  }
 };
 const chooseFrame=(n:number)=>{setFrame(n);setPaused(true)};
 return <div className="noma-home" ref={root} data-credential-assets={showCredentialAssets} data-paused={effectivePaused} data-hero-scene={frame}>
  <DemoEntrance brand="djys"/><section data-media-slot="home-hero" className="nm-hero" aria-labelledby="nm-title">
   <div className="nm-hero-visual">{frames.map((item,i)=><div key={item.src} className={`nm-hero-frame ${i===frame?'is-active':''}`} aria-hidden={i!==frame}><Image src={item.src} alt={item.alt} fill priority={i===0} unoptimized sizes="100vw" style={{objectPosition:item.position}}/>{item.video&&<video ref={heroVideo} poster={item.src} muted loop playsInline preload="none" aria-hidden="true" className="nm-hero-video"><source src="/media/arena-hero-original-720.mp4" type="video/mp4" media="(max-width:767px)"/><source src={item.video} type="video/mp4"/></video>}</div>)}
   <div className="nm-hero-shade" aria-hidden="true"/></div>
   <div className="nm-hero-title"><p className="nm-mono">{currentFrame.note}</p><h1 id="nm-title" className={currentFrame.brand==='mih'?'nm-mih-hero-title':''} aria-label={currentFrame.brand==='mih'?'Make It Happen Entertainment':'DJ YS'}>{currentFrame.brand==='mih'?<Image src="/media/mih-demo-logo.png" alt="" width={1658} height={1425} unoptimized/>:<><span className="nm-hero-word" aria-hidden="true">{[..."DJ YS"].map((c,i)=><span className="nm-hero-letter" key={i}>{c===' '?'\u00a0':c}</span>)}</span><sup aria-hidden="true">↗</sup></>}</h1><p className="nm-script">{currentFrame.script}</p></div>
   <p className="nm-hero-description">{currentFrame.copy.split('. ').map((sentence,index,parts)=><span key={sentence}>{sentence}{index<parts.length-1?'. ':''}</span>)}</p>
   <div className="nm-frame-picker" role="group" aria-label="Choose an event experience">{frames.map((item,i)=><button key={item.src} type="button" aria-label={`Show ${item.label.toLowerCase()}`} aria-pressed={frame===i} onClick={()=>chooseFrame(i)}><Image src={item.src} alt="" fill unoptimized sizes="92px"/><span>0{i+1}</span>{i===frame&&<i key={`${frame}-${paused}`} className="nm-frame-progress"/>}</button>)}<button className="nm-pause" type="button" aria-pressed={effectivePaused} onClick={()=>{setMotionRequested(true);setPaused(!effectivePaused)}} aria-label={effectivePaused?'Play hero motion':'Pause hero motion'}>{effectivePaused?<Play size={15}/>:<Pause size={15}/>}</button></div>
   <div className="nm-hero-bottom"><div><span>Make It Happen<br/>Entertainment</span><p>Twin Cities, MN<br/>Available to travel</p></div><div className="nm-hero-services"><span>The rooms</span><p>Sports · Corporate · Live<br/>Weddings · Private events</p></div><a href="#nm-about" className="nm-scroll" aria-label="Discover DJ YS"><ArrowDown aria-hidden="true"/></a><LinkArrow href={currentFrame.href}>{currentFrame.cta}</LinkArrow></div>
  </section>
  <CredentialMarquee/><section data-media-slot="home-artist" id="nm-about" className="nm-section nm-about">
   <Label number="01">The artist</Label>
   <Reveal as="h2" className="nm-statement">More than music.<br/><em>A feel for the room.</em></Reveal>
   <div className="nm-about-grid"><figure className="nm-portrait"><Image src="/media/redesign/artist-smile-1280.webp" alt="Jordan Townsend smiling behind the decks, holding the brim of his cap" fill unoptimized sizes="(max-width:700px) 100vw,25vw"/><figcaption>Jordan Townsend<span>DJ YS</span></figcaption></figure><dl className="nm-facts"><div><dt>The name</dt><dd>DJ YS</dd></div><div><dt>The home</dt><dd>Twin Cities, Minnesota</dd></div><div><dt>The approach</dt><dd>Prepared. Present. Personal.</dd></div><div className="nm-signature"><MonogramReveal/></div></dl><div className="nm-about-copy"><Reveal as="h3">Meet Jordan Townsend.</Reveal><p>The artist is DJ YS. The team behind your occasion is Make It Happen Entertainment. From arena nights to your closest people on the dance floor, Jordan brings the music and emcee presence to meet the moment.</p><p>The people change. The setting changes. The attention to the moment stays the same.</p><LinkArrow href="/about">Meet DJ YS</LinkArrow></div></div>
  </section>
  <section data-media-slot="home-controller" className="nm-mosaic" aria-label="DJ YS performance archive"><div className="nm-mosaic-stage"><div className="nm-mosaic-scrim"/><ScrollController/><div className="nm-mosaic-copy"><span className="nm-mosaic-mark" aria-hidden="true">YS</span><h2>{['Many worlds.','One DJ.','All in.'].map((line,i)=><span className="nm-mosaic-line" key={line}><span>{i===2?<em>{line}</em>:line}</span></span>)}</h2><LinkArrow href="/media">See the archive</LinkArrow></div></div></section>
  <section id="nm-rooms" className="nm-section nm-rooms"><div className="nm-section-heading"><Label number="02">Find your room</Label><div><Reveal as="h2">The occasion<br/>sets the stage.</Reveal><p>Choose your world. We’ll take it from there.</p></div></div><div className="nm-services">{rooms.map((room,i)=><article key={room.name} className={`nm-service ${service===i?'is-open':''}`}><h3><button type="button" aria-expanded={service===i} aria-controls={`nm-room-${i}`} onClick={()=>setService(service===i?-1:i)}><span className="nm-mono">E. <b>(0{i+1})</b></span><span>{room.name}</span><span className="nm-toggle-icon">{service===i?<Minus/>:<Plus/>}</span></button></h3><div className={`nm-collapse ${service===i?'is-open':''}`} id={`nm-room-${i}`} aria-hidden={service!==i} inert={service!==i}><div className="nm-collapse-inner"><div className="nm-service-content"><div><h4>{room.tag}</h4><p>{room.copy}</p></div><div><span className="nm-mono">Built around</span><ul>{room.list.map(line=><li key={line}>{line}</li>)}</ul><LinkArrow href={room.href}>Explore {room.name.replace('.','')}</LinkArrow></div></div></div></div></article>)}</div></section>
  <section className="nm-section nm-discipline"><Label number="03">Behind the energy</Label><div className="nm-discipline-heading"><Reveal as="h2">The room sees<br/><em>the moment.</em><br/>You feel the preparation.</Reveal><p>Music that fits the people. A clear plan for the important cues. Space to be spontaneous when the night calls for it.</p></div><div className="nm-discipline-grid"><div className="nm-blue-panel"><span className="nm-mono">The approach</span><h3>Read the room.<br/>Respect the moment.<br/>Make it happen.</h3><LinkArrow href="/booking">Talk about your event</LinkArrow></div><div className="nm-principles"><article><span className="nm-mono">01 / Before the first track</span><h3>Know the people.</h3><p>Your audience, your taste, and the moments that matter shape the music direction.</p></article><article><span className="nm-mono">02 / When it’s live</span><h3>Feel the shift.</h3><p>The plan sets the foundation. The energy in the room guides what comes next.</p></article></div></div></section>
  <section className="nm-section nm-process"><div className="nm-process-stage"><div className="nm-section-heading"><Label number="04">From first message to last track</Label><div><Reveal as="h2">A clear plan.<br/>An unforgettable feeling.</Reveal><p>One conversation starts it. Here’s how your event takes shape.</p></div></div><div className="nm-process-panels">{steps.map((step,i)=><article key={step.name} className={process===i?'is-active':''}><button type="button" aria-expanded={process===i} aria-controls={`nm-step-${i}`} onClick={()=>chooseProcess(i)}><span className="nm-mono">P. <b>(0{i+1})</b></span><h3>{step.name}</h3></button><div id={`nm-step-${i}`} aria-hidden={process!==i} inert={process!==i}><ul>{step.details.map(d=><li key={d}>{d}</li>)}</ul><p>{step.copy}</p></div></article>)}</div><div className="nm-process-controls"><span className="nm-mono">0{process+1} / 04</span><div><button aria-label="Previous planning step" onClick={()=>chooseProcess((process+3)%4)}><ArrowLeft/></button><button aria-label="Next planning step" onClick={()=>chooseProcess((process+1)%4)}><ArrowRight/></button></div></div></div></section>
  <section data-media-slot="home-live-film" className="nm-film"><div className="nm-film-heading"><Label number="05">In the mix</Label><Reveal as="h2">Let the room<br/>do the talking.</Reveal><a className="nm-link" href="/media">Watch more <span><ArrowUpRight/></span></a></div><video controls playsInline preload="none" poster="/media/archive/poster-14-crowd.jpg" aria-label="DJ YS live nightclub performance"><source src="/media/archive/reel-14.mp4" type="video/mp4"/><track kind="captions" src="/media/dj-ys-performance-captions.vtt" srcLang="en" label="English" default/></video><p className="nm-mono">Live performance / From the DJ YS archive</p></section>
  <section className="nm-wedding"><div><Label number="06">Weddings / Make It Happen Entertainment</Label><Reveal as="h2">Your people.<br/>Your soundtrack.<br/><em>Your night.</em></Reveal><p>The important cues are planned.<br/>The dance floor is read live.</p><LinkArrow href="/weddings">Enter the wedding experience</LinkArrow></div></section>
  <section className="nm-section nm-faq"><div><Label number="07">Before we meet</Label><Reveal as="h2">Good<br/>questions.</Reveal><p>Have something else in mind?</p><LinkArrow href="/contact">Let’s talk</LinkArrow></div><div className="nm-faq-list">{faqs.map(([question,answer],i)=><article key={question}><h3><button type="button" aria-expanded={faq===i} aria-controls={`nm-answer-${i}`} onClick={()=>setFaq(faq===i?null:i)}><span className="nm-mono">0{i+1}</span>{question}{faq===i?<Minus/>:<Plus/>}</button></h3><div className={`nm-collapse ${faq===i?'is-open':''}`} id={`nm-answer-${i}`} aria-hidden={faq!==i} inert={faq!==i}><div className="nm-collapse-inner"><p>{answer}</p></div></div></article>)}</div></section>
  <section className="nm-booking-heading"><Label number="08">The next room could be yours</Label><Reveal as="h2">Let’s make<br/><em>it happen.</em></Reveal><p>Check your date. Tell Jordan what you’re planning.</p></section>
  <AvailabilityForm showCredentialAssets={showCredentialAssets}/>
  <section className="nm-section nm-notes"><div className="nm-section-heading"><Label number="09">Field notes / from the source</Label><div><Reveal as="h2">Beyond the booth.</Reveal><LinkArrow href="/press">Press & the story</LinkArrow></div></div><div className="nm-note-list">{sources.filter((_,i)=>showCredentialAssets||i>=2).map((note,i)=><a key={note.href} href={note.href} target="_blank" rel="noopener noreferrer"><span className="nm-mono">0{i+1}</span><div><p className="nm-mono">{note.source}</p><h3>{note.title}</h3></div><ArrowUpRight aria-hidden="true"/></a>)}</div></section>
  <footer className="nm-footer"><Image className="nm-footer-mih" src="/media/mih-demo-logo.png" alt="Make It Happen Entertainment" width={1658} height={1425} unoptimized/><div className="nm-footer-nav"><a className="nm-wordmark" href="/">DJ YS</a><nav aria-label="Footer"><a href="/sports">Sports</a><a href="/weddings">Weddings</a><a href="/corporate-events">Corporate</a><a href="/live">Live</a><a href="/music">Music</a><a href="/about">About</a><a href="/contact">Contact</a></nav></div><div className="nm-footer-title"><span className="nm-mono">Jordan Townsend<br/>Twin Cities & beyond</span><div><p aria-label="DJ YS" className="nm-footer-word">{[..."DJ YS"].map((c,i)=><span className="nm-footer-letter" aria-hidden="true" key={i}>{c===' '?'\u00a0':c}</span>)}</p><span className="nm-script">Make it happen.</span></div><LinkArrow href="/booking">Book DJ YS</LinkArrow></div><div className="nm-footer-bottom"><nav aria-label="Official DJ YS social channels">{socials.map(([label,href])=><a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight aria-hidden="true"/></a>)}</nav><nav aria-label="Legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/accessibility">Accessibility</a></nav><span>© {new Date().getFullYear()} DJ YS</span></div></footer>
 </div>;
}
