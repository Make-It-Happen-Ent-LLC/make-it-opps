import { MIHServicesReviews } from './MIHServicesReviews';
/* eslint-disable @next/next/no-html-link-for-pages -- full-document navigation on public routes. */
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { AvailabilityForm } from './AvailabilityForm';
import { ScrollVideo } from './ScrollVideo';
import { ExperienceLinks } from './ExperienceLinks';
const weddingPromises = ['One accountable DJ', 'Planning built around your room', 'Personal availability review'];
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

    <section data-media-slot="wedding-first-dance" className="sl-night" id="the-night" aria-labelledby="night-title">
      <ScrollVideo src="/media/weddings/website-select-first-dance.mp4" poster="/media/weddings/website-select-first-dance-poster.webp" label="Newlyweds share a close moment on the dance floor" />
      <div className="sl-night-shade" aria-hidden="true" />
      <div className="sl-night-top"><p className="sl-eyebrow">02 / THE MOMENT</p><span>WHEN THE ROOM MAKES SPACE FOR YOU.</span></div>
      <h2 id="night-title">YOUR<br /><em>FIRST</em><br />DANCE.</h2>
      <div className="sl-night-bottom"><p>Your song.<br />Your people.<br />The right moment.</p><a href="#availability">Check your date <ArrowUpRight aria-hidden="true" /></a><small>First dance · selected wedding footage</small></div>
    </section>


    <section className="sl-overture" id="make-it-happen" aria-labelledby="mih-title">
      <p className="sl-eyebrow">THE WEDDING EXPERIENCE</p>
      <h2 id="mih-title">Enjoy your special day.<br /><em>We’ll read the room.</em></h2>
      <div className="sl-overture-footer"><p>From your entrance to the final dance, the music follows your people. Plan the songs and the moments with DJ YS, then leave room for the live energy that makes a celebration yours.</p><a className="sl-text-link" href="#availability">Check your date <ArrowUpRight aria-hidden="true" /></a></div>
    </section>


    <section className="sl-craft" aria-labelledby="craft-title">
      <header><p className="sl-eyebrow">THE CARE BEHIND THE ENERGY</p><h2 id="craft-title">Personality. Professionalism.<br /><em>Peace of mind.</em></h2></header>
      <div className="sl-craft-body"><div><p>Start with your must-plays, your do-not-plays and how you want the night to feel. Plan entrances, names and microphone moments with Jordan, then let the dance floor take its own shape.</p><div className="sl-promises">{weddingPromises.map((promise, index) => <div key={promise}><span>0{index + 1}</span><strong>{promise}</strong><Check aria-hidden="true" /></div>)}</div><a className="sl-text-link" href="/weddings/planning-process">Behind the scenes <ArrowUpRight aria-hidden="true" /></a><a className="sl-text-link" href="/weddings/planners-and-venues">For your planner &amp; venue <ArrowUpRight aria-hidden="true" /></a></div></div>
    </section>

<section className="wedding-documentary" aria-labelledby="ceremony-heading"><header><p className="sl-eyebrow">THE CEREMONY</p><h2 id="ceremony-heading">Make space<br/><em>for the moment.</em></h2><p>From the ceremony setup to the people gathered around you.</p></header><figure data-media-slot="wedding-ceremony"><ScrollVideo src="/media/selected/wedding-ceremony.mp4" poster="/media/selected/wedding-ceremony-poster.jpg" label="Outdoor wedding ceremony beneath a white floral arch"/><figcaption>Outdoor ceremony / supplied event footage</figcaption></figure></section>
<section className="wedding-documentary wedding-documentary-reverse" aria-labelledby="reception-heading"><header><p className="sl-eyebrow">AFTER DARK</p><h2 id="reception-heading">When the room<br/><em>joins in.</em></h2><p>String lights, a disco ball, and an outdoor dance floor in motion.</p></header><figure data-media-slot="wedding-reception"><ScrollVideo src="/media/selected/outdoor-dance-floor.mp4" poster="/media/selected/outdoor-dance-floor-poster.jpg" label="Guests dancing outdoors beneath string lights and a disco ball"/><figcaption>Outdoor evening dance floor / supplied event footage</figcaption></figure></section>
<section className="wedding-jordan"><div><p className="sl-eyebrow">THE PERSON BEHIND THE PARTY</p><h2>A big-room instinct.<br /><em>A personal touch.</em></h2><p>Jordan brings the same attention to your first dance that he brings to a building full of people. Listening comes first. The right record follows.</p><a className="sl-text-link" href="/about">Meet DJ YS <ArrowUpRight aria-hidden="true" /></a><a className="sl-text-link" href="/weddings/planning-process">Explore the planning process <ArrowUpRight aria-hidden="true" /></a></div></section>
</div><MIHServicesReviews context="wedding"/><AvailabilityForm initialEventType="Wedding" /><ExperienceLinks routeKey="weddings" /></main>}
