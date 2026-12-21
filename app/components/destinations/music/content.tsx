import Link from 'next/link';
import type { Metadata } from "next";
import { SiteHeader } from "@/app/components/SiteHeader";
import { SiteFooter } from "@/app/components/SiteFooter";
import { PhotoGallery } from "@/app/components/PhotoGallery";
import s from "./music-edit.module.css";
import { ShaderField } from "@/app/components/ShaderField";
import { PublicMotion } from "@/app/components/PublicMotion";
import { ArrowMark } from "@/app/components/ArrowMark";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title:"DJ YS Music",
  description:"A look at Jordan Townsend’s approach to a set, from the decks to the dance floor.",
  robots:{index:false,follow:false},
};
const media="/media/review/djys/live";

export default function MusicPreview(){

  return <div className="public-site mih-standard">
    <a className="skip-link" href="#main">Skip to content</a>
    <SiteHeader activePath="/music" bookingAnchor="/live#booking-dates"/>
    <main id="main" className={s.music}>
      <section className={s.cover} aria-labelledby="music-title">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/upgrade/led-wall.webp" alt="A wall of warm stage lights behind the booth" width={2200} height={1237} fetchPriority="high"/>
        <ShaderField tone="violet"/>
        <PublicMotion />
        <div className={s.title} data-reveal="">
          <p className={s.kicker}>DJ YS / Music</p>
          <h1 id="music-title">The next<br/><em>record.</em></h1>
          <p>What makes a set is the shift from one track to the next, and knowing when to make it.</p>
          <a href="#selection">How the set takes shape <ArrowMark direction="down" /></a>
        </div>
      </section>
      <section className={s.essay} id="selection" aria-labelledby="selection-title">
        <div className={s.words}><p className={s.kicker}>01 / Selection and timing</p><h2 id="selection-title">Start with<br/><em>the crowd.</em></h2><p>An opener and a late-night set have different jobs. The first gets people listening; the second has to surprise a dance floor that’s already moving. Start with the slot, the people, and what the night needs next.</p><Link href="/live">See DJ YS on stage <ArrowMark /></Link></div>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${media}/02-booth-plate.jpeg`} alt="Vinyl and DJ equipment against the night lights outside the booth" width={2048} height={1152} loading="lazy"/>
          <figcaption>Selection notes / At the decks</figcaption>
        </figure>
      </section>
      <PhotoGallery/>
      <section className={s.close} aria-labelledby="music-book"><p className={s.kicker}>02 / Booking</p><h2 id="music-book">Tell us about<br/><em>the set.</em></h2><Link href="/live#booking-dates">Discuss a live set <ArrowMark /></Link></section>
    </main>
    <SiteFooter/>
  </div>;
}
