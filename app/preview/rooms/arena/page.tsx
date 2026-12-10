import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { DestinationBooking } from "@/app/components/DestinationBooking";
import { VerticalEditorial } from "@/app/components/VerticalEditorial";
import { publishedBlogs } from "@/lib/neon-site-editor";
import { roomsPreviewEnabled } from "@/lib/rooms-booking";
import { SportsFilm } from "./sports-film";
import s from "../event-chapters.module.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Sports & Arena",robots:{index:false,follow:false}};
export default async function SportsPreview(){
 if(!roomsPreviewEnabled(process.env.VERCEL_ENV,process.env.NODE_ENV))notFound();
 const posts=await publishedBlogs("sports",3);
 return <div className="public-site mih-standard"><a href="#main" className="skip-link">Skip to content</a><SiteHeader activePath="/sports" bookingAnchor="#booking-dates" />
  <main id="main"><SportsFilm/><section className={s.arena} aria-labelledby="cues-title">
     <div><p className={s.eyebrow}>02 / Game presentation</p><h2 id="cues-title">Behind<br/><em>the cues.</em></h2><p>From warmups to the final horn, Jordan plays for the moment in front of him. He DJs for the Minnesota Wild and Minnesota Frost.</p></div>
     <figure><video src="/media/arena-hero-original-720.mp4" poster="/media/arena-hero-poster.jpg" controls playsInline preload="none" aria-label="DJ YS working from the arena booth" /><figcaption>From the booth / Arena film</figcaption></figure>
  </section><VerticalEditorial category="sports" posts={posts}/><DestinationBooking variant="sports"/></main></div>;
}
