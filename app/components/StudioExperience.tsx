import { CampaignOptics } from './CampaignOptics';
import { HeroBooking } from './HeroBooking';
import { CampaignArchive } from './CampaignArchive';
import { roomForPath } from '@/lib/flagship-routing';
import { FlagshipArchivePlayer } from './FlagshipAudio';
import { bookingReassurance } from './PrincipalGuarantee';
import { RoomEnergy } from './RoomEnergy';
import Image from 'next/image';
import { StudioPhoto, type StudioPhotoName } from './StudioPhoto';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, ArrowDown } from 'lucide-react';
import type { DjYsPage } from '@/lib/djys-pages';
import { HeroVideo } from './HeroVideo';
import { MediaArchive } from './MediaArchive';
import { PublishedCredentials } from './PublishedCredentials';
import { OfficialVideoSelections } from './OfficialVideoSelections';
import { MIHServicesReviews } from './MIHServicesReviews';
import { ScrollVideo } from './ScrollVideo';
import { StudioLabel } from './StudioHome';
import './studio-sports.css';

type Art={hero:string;heroAlt:string;heroVideo?:string;proofLabel:string;proofTitle:string;detailKicker:string;convictionTitle:string;convictionAccent:string;convictionBody:string;finalTitle:string;visuals:Array<{kind?:'image'|'video';src:string;poster?:string;srcSet?:string;alt:string;label:string}>};
const titles:Record<string,[string,string]>={
 'corporate-events':['Good energy.','Well executed.'],sports:['Big room.','Bigger feeling.'],live:['After dark.','Fully alive.'],'live-music':['On stage.','In the moment.'],music:['Press play.','Find your rhythm.'],about:['DJ YS.','Jordan Townsend.'],press:['The story.','Behind the sound.'],'weddings/planning-process':['Your night.','A clear plan.'],'weddings/planners-and-venues':['In sync.','From the start.']
};
export function StudioExperience({routeKey,page,art}:{routeKey:string;page:DjYsPage;art:Art}){
 const campaignPreview=process.env.VERCEL_ENV==='preview';
 const micFinish=campaignPreview&&routeKey==='live';
 const optics=({ 'corporate-events':'corporate', sports:'sports', live:'live', music:'music', about:'about' } as const)[routeKey as 'corporate-events'|'sports'|'live'|'music'|'about'];
 const title=micFinish?['Read the','room.']:titles[routeKey]??[page.headline,''];
 const originalPhoto=art.hero.match(/studio-originals\/(performance|corporate|artist-smile|live-stage|wedding)-/)?.[1] as StudioPhotoName|undefined;
 const photoPosition=routeKey==='corporate-events'?'center 65%':routeKey==='live'?'center 25%':'center 52%';
 return <main id="main" className={`st-route st-route-${routeKey.replaceAll('/','-')}`}>
  <section className={`st-route-hero ${art.hero?'':'st-route-type'}${micFinish?' finish-mic':''}`} aria-labelledby="st-route-title">
   {art.hero&&<div className="st-route-media">{micFinish?<Image src="/media/owner-selects/live-microphone.webp" alt="Jordan Townsend performing with a microphone" fill priority unoptimized sizes="100vw"/>:campaignPreview&&routeKey==='music'?<Image src="/media/reference/turntables.jpg" alt="The original DJ YS turntables and sticker-covered laptop in the booth" fill priority unoptimized sizes="100vw"/>:originalPhoto?<StudioPhoto name={originalPhoto} alt={art.heroAlt} priority sizes="(max-width:760px) 75vh, 100vw" position={photoPosition}/>:art.heroVideo?<HeroVideo src={art.heroVideo} poster={art.hero}/>:<Image src={art.hero} alt={art.heroAlt} fill priority fetchPriority="high" unoptimized sizes="100vw"/>}</div>}
   {micFinish&&<div aria-hidden="true" className="finish-cutout"/>}<div className="st-route-shade"/>{campaignPreview&&optics&&<CampaignOptics variant={optics}/>}<div className="st-route-heading"><h1 id="st-route-title">{title[0]}{title[1]&&<> <em>{title[1]}</em></>}</h1><div><p>{page.intro}</p>{campaignPreview?<HeroBooking initialRoom={roomForPath('/'+routeKey)}/>:<Link className="st-button" href={page.ctaHref}>Check your date <svg className="flagship-cta-arrow" aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3.5 12.5l9-9m-6 0h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></Link>}<p className="st-booking-reassurance">{bookingReassurance}</p></div></div><a className="st-route-scroll" href="#the-experience">Explore the experience<ArrowDown aria-hidden="true"/></a>
  </section>
  <nav className="st-route-nav" aria-label="Explore event experiences">{[['Weddings','/weddings'],['Corporate','/corporate-events'],['Sports','/sports'],['Live','/live'],['Music','/music']].map(([name,href])=><Link key={href} href={href} aria-current={`/${routeKey}`===href?'page':undefined}>{name}<ArrowUpRight aria-hidden="true"/></Link>)}</nav>
  <section id="the-experience" className="st-route-intro st-paper"><StudioLabel number="01">{art.proofLabel}</StudioLabel><h2>{art.proofTitle}</h2><p>{page.proof}</p></section>
  {campaignPreview&&<CampaignArchive routeKey={routeKey}/>}
  {art.visuals.length>0&&<section className="st-route-gallery st-paper" aria-label="Inside the experience">{art.visuals.map((visual,index)=><figure key={visual.src} className={routeKey==='sports'&&visual.src==='/media/field-notes/arena-booth.webp'?'st-arena-booth':undefined}><div>{visual.kind==='video'?<ScrollVideo src={visual.src} poster={visual.poster??art.hero} label={visual.alt}/>:<Image src={visual.src} alt={visual.alt} fill unoptimized sizes={index===0?'(max-width:760px) 100vw, 60vw':'(max-width:760px) 100vw, 40vw'}/>}</div><figcaption><span>0{index+1}</span>{visual.label}</figcaption></figure>)}</section>}
  {routeKey==='music'&&<><FlagshipArchivePlayer/><OfficialVideoSelections kind="mix"/><MediaArchive/></>}
  {routeKey==='corporate-events'&&<><RoomEnergy kind="corporate"/><OfficialVideoSelections kind="corporate"/></>}
  <section className="st-route-details st-paper"><StudioLabel number="02">{art.detailKicker}</StudioLabel><div>{page.sections.map((section,index)=><article key={section.title}><span>0{index+1}</span><h2>{section.title}</h2><div><p>{section.body}</p>{section.points&&<ul>{section.points.map(point=><li key={point}>{point}</li>)}</ul>}</div></article>)}</div></section>
  {routeKey==='press'&&<PublishedCredentials/>}
  <section className="st-route-conviction"><StudioLabel number="03">The approach</StudioLabel><h2>{art.convictionTitle}{' '}<em>{art.convictionAccent}</em></h2><p>{art.convictionBody}</p>{routeKey.startsWith('weddings')&&<nav aria-label="Wedding planning"><Link className="st-text-link" href="/weddings/planning-process">The planning process<ArrowUpRight aria-hidden="true"/></Link><Link className="st-text-link" href="/weddings/planners-and-venues">For planners & venues<ArrowUpRight aria-hidden="true"/></Link></nav>}</section>
  {routeKey==='corporate-events'&&<MIHServicesReviews context="corporate"/>}
  <section className="st-route-close"><StudioLabel number="04">Start a conversation</StudioLabel><h2>{art.finalTitle}</h2><Link className="st-button" href={page.ctaHref}>{page.cta}<ArrowRight aria-hidden="true"/></Link><p>An inquiry starts the conversation. Your date is confirmed through agreed booking arrangements.</p></section>
 </main>
}

