import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { DestinationBooking } from "@/app/components/DestinationBooking";
import { VerticalEditorial } from "@/app/components/VerticalEditorial";
import { publishedBlogs } from "@/lib/neon-site-editor";
import { roomsPreviewEnabled } from "@/lib/rooms-booking";
import s from "../event-chapters.module.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Weddings",robots:{index:false,follow:false}};
export default async function WeddingsPreview(){
 if(!roomsPreviewEnabled(process.env.VERCEL_ENV,process.env.NODE_ENV))notFound();
 const posts=await publishedBlogs("weddings",3);
 return <div className="public-site mih-standard"><a href="#main" className="skip-link">Skip to content</a><SiteHeader activePath="/weddings" bookingAnchor="#booking-dates" />
  <main id="main" className={s.weddings}>
    <section className={s.ceremony} aria-labelledby="weddings-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/review/djys/weddings/ceremony.jpg" alt="A couple at the end of a flower-lined aisle surrounded by their guests" width={2048} height={877} fetchPriority="high" />
      <div><p className={s.eyebrow}>Make It Happen Entertainment / Weddings</p><h1 id="weddings-title">Your people.<br/><em>Your night.</em></h1><a href="#booking-dates" className={s.book}>Start with your date <span aria-hidden="true">↗</span></a></div>
    </section>
    <section className={s.firstDance} aria-labelledby="first-dance-title">
      <div><p className={s.eyebrow}>02 / The reception</p><h2 id="first-dance-title">Make space<br/><em>for the moment.</em></h2><p>The song you chose. The people you came with. Then a dance floor that feels like yours. We work through the cues with your planner so you don’t have to watch the clock.</p></div>
      <figure><video src="/media/redesign/wedding-first-dance-silent.mp4" poster="/media/redesign/wedding-first-dance-1280.webp" controls playsInline preload="none" aria-label="A couple sharing their first dance"/><figcaption>The first dance / Reception film</figcaption></figure>
    </section><VerticalEditorial category="weddings" posts={posts}/><DestinationBooking variant="weddings"/>
  </main></div>;
}
