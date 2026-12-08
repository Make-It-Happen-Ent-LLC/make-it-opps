/* eslint-disable @next/next/no-img-element -- Native responsive markup reuses the already-published Arena variants without a second image loader. */
import './studio-home-quiet.css';
import { ArtistWorld } from './ArtistWorld';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { EditorialProof } from './EditorialProof';
import { PrincipalGuarantee } from './PrincipalGuarantee';
import { StudioScene } from './StudioScene';
const experiences: readonly {name:string;href:string;image:string;alt:string;line:string;srcSet?:string}[]=[
 {name:'Sports & arenas',href:'/sports',image:'/media/owner-selects/arena-jersey.jpeg',alt:'DJ YS overlooking the ice arena from behind the booth',line:'Music on cue. Energy in the stands.',srcSet:'/media/owner-selects/arena-jersey-768.jpg 768w, /media/owner-selects/arena-jersey.jpeg 1290w'},
 {name:'Weddings',href:'/weddings',image:'/media/owner-selects/wedding-couple-and-room.webp',alt:'A newlywed couple on the dance floor surrounded by their guests',line:'Your people. Your soundtrack. Your night.'},
 {name:'Live & nightlife',href:'/live',image:'/media/owner-selects/live-microphone.webp',alt:'DJ YS performing with a microphone',line:'A set that stays with the room.'},
 {name:'Corporate & special events',href:'/corporate-events',image:'/media/owner-selects/redbull-vehicle.jpeg',alt:'DJ YS performing on the Red Bull truck',line:'Bring the energy. Respect the program.'},
];
const gallerySportsSizes = '(max-width: 760px) calc(100vw - 40px), (max-width: 1359px) 47vw, 596px';
export function StudioLabel({number,children}:{number:string;children:React.ReactNode}){return <p className="st-label"><span>({number})</span>{children}</p>}
export function StudioBookingClose(){return <section className="st-close"><StudioLabel number="05">Your next great night</StudioLabel><h2>LET’S MAKE{' '}<em>a night of it.</em></h2><div className="st-close-grid"><div className="st-close-booking"><Link className="st-button" href="/booking">Check your date <svg className="flagship-cta-arrow" aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3.5 12.5l9-9m-6 0h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></Link><p>Share your date, venue and what you have in mind.<br/>Jordan reviews availability personally. No deposit required to inquire.</p></div><PrincipalGuarantee/></div></section>}
export function StudioHome({showCredentialAssets=false}:{showCredentialAssets?:boolean}){return <><SiteHeader/><main id="main"><StudioScene/><section id="cinema-approach" className="st-approach st-paper"><StudioLabel number="01">The approach</StudioLabel><h2>The right music.<br/>{' '}At exactly the <em>right moment.</em></h2><div className="st-approach-foot"><span>Good planning.<br/>Great instincts.</span><p>A room is more than a playlist. It’s your people, your moments, and knowing what comes next. DJ YS brings the preparation before the doors open—and the instinct to follow the energy once they do.</p><Link className="st-text-link" href="/about">Meet Jordan<ArrowUpRight aria-hidden="true"/></Link></div></section>
 <EditorialProof/>
 <section className="st-experiences st-paper" id="experiences"><StudioLabel number="02">Selected experiences</StudioLabel><h2>One DJ.<br/>{' '}Every kind of room.</h2><div className="st-experience-grid">{experiences.map((item,index)=><Link href={item.href} className={`st-experience st-experience-${index}`} key={item.name}><div className="st-experience-photo st-experience-photo-deferred"><img src={item.image} srcSet={item.srcSet} sizes={item.srcSet ? gallerySportsSizes : undefined} alt={item.alt} loading="lazy" decoding="async" fetchPriority="low"/></div><h3><span>0{index+1} / {item.name}</span><ArrowUpRight aria-hidden="true"/></h3><p>{item.line}</p></Link>)}</div><Link href="/booking?event=private" className="st-private-link"><span>Something a little more personal?</span>Private celebrations<ArrowUpRight aria-hidden="true"/></Link></section>
 <ArtistWorld showCredentialAssets={showCredentialAssets}/>
 <section className="st-process"><StudioLabel number="04">From the first conversation</StudioLabel>{[['Share the date','Tell us where, when, and how you want it to feel. Jordan reviews the date and fit with you.'],['Shape the night','Agree on the scope, then build the music, moments and cues around your event.'],['Make it happen','A clear plan behind the scenes. A DJ who can read what’s happening in front of him.']].map(([title,copy],index)=><div className="st-process-row" key={title}><span>0{index+1}</span><h3>{title}</h3><p>{copy}</p></div>)}</section><StudioBookingClose/></main><SiteFooter/></>}
