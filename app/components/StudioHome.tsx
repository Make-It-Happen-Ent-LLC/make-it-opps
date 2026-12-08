import Image from 'next/image';
import { ArtistWorld } from './ArtistWorld';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { StudioScene } from './StudioScene';
import './studio-room-cut.css';
const experiences=[
 {name:'Sports & arenas',href:'/sports',image:'/media/owner-selects/arena-jersey.jpeg',alt:'DJ YS overlooking the ice arena from behind the booth',line:'Music on cue. Energy in the stands.'},
 {name:'Weddings',href:'/weddings',image:'/media/owner-selects/wedding-couple-and-room.webp',alt:'A newlywed couple on the dance floor surrounded by their guests',line:'Your people. Your soundtrack. Your night.'},
 {name:'Live & nightlife',href:'/live',image:'/media/owner-selects/live-microphone.webp',alt:'DJ YS performing with a microphone',line:'A set that stays with the room.'},
 {name:'Corporate & special events',href:'/corporate-events',image:'/media/studio-originals/corporate-1600.webp',alt:'DJ YS performing at CES',line:'Bring the energy. Respect the program.'},
];
export function StudioLabel({number,children}:{number:string;children:React.ReactNode}){return <p className="st-label"><span>({number})</span>{children}</p>}
export function StudioBookingClose(){return <section className="st-close"><StudioLabel number="05">Your next great night</StudioLabel><h2>LET’S MAKE<em>a night of it.</em></h2><div><Link className="st-button" href="/booking">Check your date<ArrowRight aria-hidden="true"/></Link><p>Share your date, venue and what you have in mind.<br/>Availability is reviewed personally.</p></div></section>}
export function StudioHome({showCredentialAssets=false}:{showCredentialAssets?:boolean}){return <><SiteHeader/><main id="main"><StudioScene/><section id="cinema-approach" className="st-approach st-room-cut" aria-labelledby="st-room-title">
  <div className="st-room-cut-index"><StudioLabel number="01">The approach</StudioLabel><span aria-hidden="true">DJ YS / MPLS</span></div>
  <figure className="st-room-cut-image">
   <Image src="/media/owner-selects/live-original-1800.jpg" fill unoptimized sizes="(max-width:760px) 100vw, 63vw" alt="Jordan reaches toward the camera over the DJ decks in orange and blue stage light"/>
  </figure>
  <h2 id="st-room-title">Read the<br/><em>room.</em></h2>
  <div className="st-room-cut-note"><p>Read the people, catch the cue, play the right record. That’s the difference between a playlist and a DJ.</p><Link className="st-text-link" href="/about">Meet Jordan<ArrowUpRight aria-hidden="true"/></Link></div>
 </section>
 <section className="st-experiences st-paper" id="experiences"><StudioLabel number="02">Selected experiences</StudioLabel><h2>One DJ.<br/>Every kind of room.</h2><div className="st-experience-grid">{experiences.map((item,index)=><Link href={item.href} className={`st-experience st-experience-${index}`} key={item.name}><div className="st-experience-photo"><picture>{index===0&&<source media="(max-width:760px)" srcSet="/media/owner-selects/arena-jersey-768.jpg"/>}<Image src={item.image} alt={item.alt} fill unoptimized sizes="(max-width:700px) 100vw, 50vw"/></picture></div><h3><span>0{index+1} / {item.name}</span><ArrowUpRight aria-hidden="true"/></h3><p>{item.line}</p></Link>)}</div><Link href="/booking?event=private" className="st-private-link"><span>Something a little more personal?</span>Private celebrations<ArrowUpRight aria-hidden="true"/></Link></section>
 <ArtistWorld showCredentialAssets={showCredentialAssets}/>
 <section className="st-process"><StudioLabel number="04">From the first conversation</StudioLabel>{[['Share the date','Tell us where, when, and how you want it to feel. Jordan reviews the date and fit with you.'],['Shape the night','Agree on the scope, then build the music, moments and cues around your event.'],['Make it happen','A clear plan behind the scenes. A DJ who can read what’s happening in front of him.']].map(([title,copy],index)=><div className="st-process-row" key={title}><span>0{index+1}</span><h3>{title}</h3><p>{copy}</p></div>)}</section><StudioBookingClose/></main><SiteFooter/></>}
