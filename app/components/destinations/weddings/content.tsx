import type { Metadata } from "next";
import { CinemaMotion } from "@/app/components/CinemaMotion";
import { ShaderField } from "@/app/components/ShaderField";
import { PublicMotion } from "@/app/components/PublicMotion";
import { ArrowMark } from "@/app/components/ArrowMark";
import { SiteHeader } from "@/app/components/SiteHeader";
import { DestinationBooking } from "@/app/components/DestinationBooking";
import { VerticalEditorial } from "@/app/components/VerticalEditorial";
import { publishedBlogs } from "@/lib/neon-site-editor";
import s from "./wedding-story.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Weddings",robots:{index:false,follow:false}};

export default async function WeddingsPreview() {

 const posts=await publishedBlogs("weddings",3);
 return <div className="public-site mih-standard">
  <a href="#main" className="skip-link">Skip to content</a><SiteHeader activePath="/weddings" bookingAnchor="#booking-dates"/>
  <main id="main" className={s.page}>
   <section className={s.hero} aria-labelledby="weddings-title">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/media/review/djys/weddings/ceremony.jpg" alt="A couple at the end of a flower-lined aisle surrounded by their guests" width={2048} height={877} fetchPriority="high"/>
    <ShaderField tone="gold"/>
    <PublicMotion root="[data-public-route], .public-site"/>
    <div className={s.heroTitle} data-reveal=""><p className={s.label}>Make It Happen Entertainment / Weddings</p><h1 id="weddings-title">Your people.<br/><em>Your night.</em></h1><a href="#booking-dates" className={s.book}>Start with your date <ArrowMark /></a></div>
   </section>
   <section className={s.paper} aria-labelledby="wedding-sequence">
    <div><p className={s.label}>01 / Before the first song</p><h2 id="wedding-sequence">The day flows.<br/><em>You don&apos;t have to.</em></h2></div>
    <div className={s.paperCopy}><p>Decide what matters, then leave the handoffs to us. We work with your planner on the order, sound, and introductions so you can stay with your guests.</p><a href="#first-dance">Into the first dance <ArrowMark direction="down" /></a></div>
   </section>
   <section id="first-dance" className={s.firstDance} aria-labelledby="dance-title">
    <div className={s.danceFrame}><CinemaMotion src="/media/redesign/wedding-first-dance-silent.mp4" poster="/media/redesign/wedding-first-dance-1280.webp" alt="A couple sharing their first dance" position="50% 50%"/></div>
    <div className={s.danceType}><p className={s.label}>02 / The first dance</p><h2 id="dance-title">Make space<br/><em>for the moment.</em></h2><p>The song you chose. The people you came with. A few minutes that are just yours.</p></div>
   </section>
   <section className={s.closing} aria-labelledby="floor-title">
    <div><p className={s.label}>03 / Open the floor</p><h2 id="floor-title">Let the night <em>take over.</em></h2><p>Give Jordan the songs that have a story and the ones you never want to hear. He’ll follow the energy of your guests from there.</p></div>
    <a href="#booking-dates" className={s.book}>Start with your date <ArrowMark /></a>
   </section>
   <VerticalEditorial category="weddings" posts={posts}/><DestinationBooking variant="weddings"/>
  </main>
 </div>;
}
