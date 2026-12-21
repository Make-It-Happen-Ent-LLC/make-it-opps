import type { Metadata } from "next";
import { SiteHeader } from "@/app/components/SiteHeader";
import { DestinationBooking } from "@/app/components/DestinationBooking";
import { VerticalEditorial } from "@/app/components/VerticalEditorial";
import { publishedBlogs } from "@/lib/neon-site-editor";
import { SportsFilm } from "./sports-film";
import s from "../event-chapters.module.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Sports & Arena",robots:{index:false,follow:false}};
export default async function SportsPreview(){

 const posts=await publishedBlogs("sports",3);
 return <div className="public-site mih-standard"><a href="#main" className="skip-link">Skip to content</a><SiteHeader activePath="/sports" bookingAnchor="#booking-dates" />
  <main id="main"><SportsFilm booking={<DestinationBooking variant="sports"/>}/><section className={s.arena} aria-labelledby="cues-title">
     <div><p className={s.eyebrow}>02 / Game presentation</p><h2 id="cues-title">Behind<br/><em>the cues.</em></h2><p>From warmups to the final horn, Jordan plays for the moment in front of him. His documented Minnesota Wild game-night experience began in 2020.</p></div>
     <figure>
       {/* eslint-disable-next-line @next/next/no-img-element */}
       <img src="/media/arena-hero-poster.jpg" alt="DJ YS working at the decks above the rink" width={1920} height={1080} loading="lazy" style={{width:"100%",height:"auto",display:"block"}} />
       <figcaption>From the booth / Game night</figcaption>
     </figure>
  </section><VerticalEditorial category="sports" posts={posts}/></main></div>;
}

