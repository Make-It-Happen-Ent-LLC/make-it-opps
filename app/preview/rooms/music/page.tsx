import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { SiteFooter } from "@/app/components/SiteFooter";
import { OfficialVideoSelections } from "@/app/components/OfficialVideoSelections";
import { MediaArchive } from "@/app/components/MediaArchive";
import { roomsPreviewEnabled } from "@/lib/rooms-booking";
import s from "../performance-pages.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "DJ YS Music",
  description: "A full-length house mix by DJ YS and the performance archive.",
  robots: { index: false, follow: false },
};
export default function MusicPreview() {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  return <div className="public-site mih-standard">
    <a className="skip-link" href="#main">Skip to content</a>
    <SiteHeader activePath="/music" currentHref="/preview/rooms/music" bookingAnchor="/preview/rooms/live#booking-dates" />
    <main id="main" className={s.musicStory}>
      <section className={s.musicHero} aria-labelledby="music-title">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/review/djys/live/02-booth-master.jpeg" alt="DJ YS in headphones behind the turntables, lit in pink and green" width={2048} height={1152} fetchPriority="high" />
        <div className={s.musicText}><p className={s.kicker}>DJ YS / Music &amp; archive</p><h1 id="music-title">In the<br/><em>mix.</em></h1><p>A full house session and selected sets from real events.</p><div className={s.actions}><a className={s.gold} href="#listen">Hear the house session <span aria-hidden="true">↓</span></a><a href="#archive">Browse the archive <span aria-hidden="true">↓</span></a></div></div>
        <p className={s.musicIndex}><span>01</span> House session <span>02</span> Performance archive</p>
      </section>
      <div id="listen" className={s.listen}><OfficialVideoSelections kind="mix" /></div>
      <MediaArchive />
      <section className={s.musicClose} aria-labelledby="music-book"><p className={s.kicker}>DJ YS / Live inquiries</p><h2 id="music-book">Bring it to<br/><em>your stage.</em></h2><a className={s.gold} href="/preview/rooms/live#booking-dates">Discuss a live set <span aria-hidden="true">↗</span></a></section>
    </main>
    <SiteFooter />
  </div>;
}
