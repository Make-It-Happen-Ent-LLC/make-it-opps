/* eslint-disable @next/next/no-html-link-for-pages -- full-document navigation on public routes. */
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AvailabilityForm } from './AvailabilityForm';
import { ScrollVideo } from './ScrollVideo';
import { ExperienceLinks } from './ExperienceLinks';
import './wedding-editorial.css';
export function WeddingExperience(){return <main id="main" className="restored-wedding djys-editorial-wedding"><div className="setlist-home rh-wedding-world">
    <section data-media-slot="wedding-hero" className="sl-opening" aria-labelledby="gateway-title">
      <div className="sl-opening-copy">
        <p className="sl-eyebrow"><span>02 / WEDDINGS · MAKE IT HAPPEN</span></p>
        <h1 id="gateway-title"><span>THE FIRST</span><span>DANCE.</span><em>Make it sound like you.</em></h1>
        <div className="sl-opening-bottom"><p>Twin Cities wedding DJ &amp; emcee. From the ceremony cues to the last song, we plan what matters. Then I read the room and mix live.</p></div>
        <a className="sl-text-link djys-hero-cta" href="#availability">Check my date <ArrowRight aria-hidden="true" /></a>
      </div>
      <figure className="sl-opening-photo">
        <Image src="/media/selected/wedding-ceremony-poster.jpg" alt="An outdoor wedding ceremony beneath a white floral arch" fill priority unoptimized sizes="(max-width:760px) 100vw, 50vw" />

      </figure>
      <div className="sl-opening-strip"><span>WEDDINGS / PRIVATE EVENTS / TWIN CITIES & BEYOND</span></div>
    </section>


    <div className="dw-story" id="wedding-story">
      <section className="dw-program" aria-labelledby="wedding-story-title">
        <header><p className="dw-kicker">The wedding in three acts</p><h2 id="wedding-story-title">The day has <em>its own rhythm.</em></h2></header>
        <nav aria-label="Wedding film chapters"><ol>
          <li><a href="#the-ceremony"><span>01</span>The ceremony<ArrowUpRight size={16} aria-hidden="true" /></a></li>
          <li><a href="#the-night"><span>02</span>The first dance<ArrowUpRight size={16} aria-hidden="true" /></a></li>
          <li><a href="#the-celebration"><span>03</span>The open dance floor<ArrowUpRight size={16} aria-hidden="true" /></a></li>
        </ol></nav>
      </section>

      <section id="the-ceremony" className="dw-chapter" aria-labelledby="ceremony-heading">
        <header><p className="dw-kicker">01 / The ceremony</p><h3 id="ceremony-heading">The right cue. <em>Then quiet.</em></h3><p>We plan the processional, the mic handoff and the exit with your coordinator, so the sound supports the vows without drawing attention to itself.</p></header>
        <figure className="dw-screen" data-media-slot="wedding-ceremony">
          <div className="dw-image"><ScrollVideo src="/media/selected/wedding-ceremony.mp4" poster="/media/selected/wedding-ceremony-poster.jpg" label="outdoor wedding ceremony beneath a white floral arch" /></div>
          <figcaption>Wedding footage / Outdoor ceremony</figcaption>
        </figure>
      </section>

      <section data-media-slot="wedding-first-dance" id="the-night" className="dw-chapter dw-feature" aria-labelledby="night-title">
        <figure className="dw-screen">
          <div className="dw-image"><ScrollVideo src="/media/weddings/website-select-first-dance.mp4" poster="/media/weddings/website-select-first-dance-poster.webp" label="newlyweds sharing their first dance" /></div>
          <figcaption>Wedding footage / First dance</figcaption>
        </figure>
        <header><p className="dw-kicker">02 / The first dance</p><h3 id="night-title">Your song. <em>Your people.</em></h3><p>Pick the version you love and how long you want the spotlight. We’ll work out where to start, when to fade, and when you want everyone else to join you.</p></header>
      </section>

      <section id="the-celebration" className="dw-chapter dw-outro" aria-labelledby="reception-heading">
        <header><p className="dw-kicker">03 / The open dance floor</p><h3 id="reception-heading">When the room <em>joins in.</em></h3><p>Give Jordan your must-plays and hard no’s. He mixes live from there, listening for the record that gets another generation onto the floor.</p></header>
        <figure className="dw-screen" data-media-slot="wedding-reception">
          <div className="dw-image"><ScrollVideo src="/media/selected/outdoor-dance-floor.mp4" poster="/media/selected/outdoor-dance-floor-poster.jpg" label="guests dancing outdoors under string lights" /></div>
          <figcaption>Wedding footage / Outdoor reception</figcaption>
        </figure>
      </section>

      <section className="dw-production" id="make-it-happen" aria-labelledby="mih-title">
        <header><p className="dw-kicker">The plan behind the party</p><h2 id="mih-title">One timeline. <em>No guessing.</em></h2><p>Jordan handles music and the mic. Make It Happen coordinates the handoffs with the people running your day.</p><a className="dw-link" href="#availability">Check my date <ArrowRight size={16} aria-hidden="true" /></a></header>
        <div>
          <ol>
            <li><span aria-hidden="true">01</span><div><strong>With you</strong><p>Map entrances, confirm name pronunciations, and decide what belongs on your must-play and do-not-play lists.</p></div></li>
            <li><span aria-hidden="true">02</span><div><strong>With your planner</strong><p>Work from one run of show: entrances, toasts, first dance and who gives the cue if dinner runs long.</p></div></li>
            <li><span aria-hidden="true">03</span><div><strong>With your venue</strong><p>Confirm load-in, ceremony and reception setup, microphone locations, and the room’s sound limits.</p></div></li>
          </ol>
          <a className="dw-link" href="/weddings/planning-process">See the planning process <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="dw-link" href="/weddings/planners-and-venues">Details for planners and venues <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </section>
    </div>
</div><AvailabilityForm initialEventType="Wedding" /><ExperienceLinks routeKey="weddings" /></main>}
