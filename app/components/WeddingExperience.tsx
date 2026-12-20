/* eslint-disable @next/next/no-html-link-for-pages -- full-document navigation on public routes. */
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { AvailabilityForm } from './AvailabilityForm';
import { ExperienceLinks } from './ExperienceLinks';
import { MIHServicesReviews } from './MIHServicesReviews';
import { ScrollVideo } from './ScrollVideo';
import { WeddingHeroAtmosphere } from './WeddingHeroAtmosphere';

const weddingPromises = [
  'One accountable DJ',
  'Planning built around your room',
  'Personal availability review',
] as const;

/** Owner-drop crops (not wholesale mounts): brick desktop plate, dip mobile plate, disco reception. */
const brickHeroSrcSet = [
  '/media/weddings/owner/first-dance-brick-480.webp 480w',
  '/media/weddings/owner/first-dance-brick-768.webp 768w',
  '/media/weddings/owner/first-dance-brick-1280.webp 1280w',
  '/media/weddings/owner/first-dance-brick-1600.webp 1600w',
].join(', ');

const dipHeroSrcSet = [
  '/media/weddings/owner/first-dance-dip-480.webp 480w',
  '/media/weddings/owner/first-dance-dip-768.webp 768w',
  '/media/weddings/owner/first-dance-dip-1280.webp 1280w',
  '/media/weddings/owner/first-dance-dip-1600.webp 1600w',
].join(', ');

const discoSrcSet = [
  '/media/weddings/owner/dancefloor-disco-480.webp 480w',
  '/media/weddings/owner/dancefloor-disco-768.webp 768w',
  '/media/weddings/owner/dancefloor-disco-1280.webp 1280w',
  '/media/weddings/owner/dancefloor-disco-1600.webp 1600w',
].join(', ');

export function WeddingExperience() {
  return (
    <main id="main" className="nl-wedding">
      <section className="nl-wedding-hero" aria-labelledby="wedding-hero-title">
        {/* Reverie: layered atmosphere — ambient film + grain under the editorial plate */}
        <div className="nl-wedding-hero-atmosphere" aria-hidden="true">
          <WeddingHeroAtmosphere
            src="/media/selected/wedding-loft-first-dance.mp4"
            poster="/media/selected/wedding-loft-first-dance-poster.webp"
          />
          <div className="nl-wedding-hero-grain" />
          <div className="nl-wedding-hero-atmosphere-wash" />
        </div>

        {/* Noma: asymmetric stage — type column vs magazine plate, negative space as structure */}
        <div className="nl-wedding-hero-stage">
          <div className="nl-wedding-hero-copy">
            <p className="nl-wedding-brand">
              <span className="nl-wedding-brand-mih">Make It Happen</span>
              <span className="nl-wedding-brand-ys">DJ YS</span>
            </p>
            <p className="nl-wedding-label">Twin Cities · Wedding DJ</p>
            <h1 id="wedding-hero-title">
              <span className="nl-wedding-display">Your people.</span>
              <span className="nl-wedding-script">your night.</span>
            </h1>
            <p className="nl-wedding-lede">
              Ceremony cues to the last song. Planned with care. Mixed live for the room in front of you.
            </p>
            <div className="nl-wedding-hero-actions">
              <a className="nl-wedding-pill" href="#availability">
                Check your wedding date <ArrowRight aria-hidden="true" />
              </a>
              <p className="nl-wedding-request-note">An inquiry is a request — it never reserves a date.</p>
            </div>
          </div>

          {/* Northlight: extreme magazine crop plate with ken-burns (not full-bleed boutique) */}
          <figure data-media-slot="wedding-hero" className="nl-wedding-hero-plate">
            <div className="nl-wedding-hero-plate-frame">
              <picture>
                <source media="(max-width: 760px)" type="image/webp" srcSet={dipHeroSrcSet} sizes="100vw" />
                <source media="(min-width: 761px)" type="image/webp" srcSet={brickHeroSrcSet} sizes="(min-width: 1024px) 58vw, 100vw" />
                <Image
                  src="/media/weddings/owner/first-dance-brick-1280.webp"
                  alt="Bride and groom share a joyful first dance in a brick reception hall"
                  fill
                  preload
                  unoptimized
                  sizes="(min-width: 1024px) 58vw, 100vw"
                />
              </picture>
            </div>
          </figure>
        </div>
      </section>

      <section className="nl-wedding-edge nl-wedding-intro" aria-labelledby="wedding-intro-title">
        <div className="nl-wedding-intro-grid">
          <header className="nl-wedding-sticky">
            <p className="nl-wedding-label">01 / The night</p>
            <h2 id="wedding-intro-title">
              Enjoy your day.
              <em> We’ll read the room.</em>
            </h2>
          </header>
          <div className="nl-wedding-intro-copy">
            <p>
              Your guests should feel seen. The important moments should land cleanly. The dance floor should sound like the people actually standing on it.
            </p>
            <p>
              Start with must-plays, do-not-plays, and how you want the night to feel. Plan entrances and microphone moments with Jordan — then leave room for the live energy that makes a celebration yours.
            </p>
            <a className="nl-wedding-text-link" href="/weddings/planning-process">
              Behind the scenes <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section data-media-slot="wedding-first-dance" className="nl-wedding-moment" id="the-night" aria-labelledby="night-title">
        <ScrollVideo
          src="/media/weddings/website-select-first-dance.mp4"
          poster="/media/weddings/website-select-first-dance-poster.webp"
          label="Newlyweds share a close moment on the dance floor"
        />
        <div className="nl-wedding-moment-shade" aria-hidden="true" />
        <div className="nl-wedding-moment-copy">
          <p className="nl-wedding-label">02 / The moment</p>
          <h2 id="night-title">
            Your
            <em> first </em>
            dance.
          </h2>
          <p>Your song. Your people. The right moment.</p>
          <small>First dance · selected wedding footage</small>
        </div>
      </section>

      <section className="nl-wedding-edge nl-wedding-craft" aria-labelledby="craft-title">
        <div className="nl-wedding-craft-grid">
          <header className="nl-wedding-sticky">
            <p className="nl-wedding-label">03 / The care</p>
            <h2 id="craft-title">
              Personality. Professionalism.
              <em> Peace of mind.</em>
            </h2>
            <p>One accountable DJ. Clear planning. A personal availability review before anything is promised.</p>
            <a className="nl-wedding-pill nl-wedding-pill-ink" href="#availability">
              Check your wedding date <ArrowRight aria-hidden="true" />
            </a>
          </header>
          <div className="nl-wedding-promise-list">
            {weddingPromises.map((promise, index) => (
              <article key={promise}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{promise}</strong>
                <Check aria-hidden="true" />
              </article>
            ))}
            <a className="nl-wedding-text-link" href="/weddings/planners-and-venues">
              For your planner &amp; venue <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="nl-wedding-edge nl-wedding-doc" aria-labelledby="ceremony-heading">
        <header>
          <p className="nl-wedding-label">04 / Ceremony</p>
          <h2 id="ceremony-heading">
            Make space
            <em> for the moment.</em>
          </h2>
          <p>From the ceremony setup to the people gathered around you.</p>
        </header>
        <figure data-media-slot="wedding-ceremony">
          <ScrollVideo
            src="/media/selected/wedding-ceremony.mp4"
            poster="/media/selected/wedding-ceremony-poster.webp"
            label="Outdoor wedding ceremony beneath a white floral arch"
          />
          <figcaption>Outdoor ceremony / supplied event footage</figcaption>
        </figure>
      </section>

      <section className="nl-wedding-edge nl-wedding-doc nl-wedding-doc-reverse" aria-labelledby="reception-heading">
        <header>
          <p className="nl-wedding-label">05 / After dark</p>
          <h2 id="reception-heading">
            When the room
            <em> joins in.</em>
          </h2>
          <p>A packed floor, a disco ball, and the night opening up around you.</p>
        </header>
        <figure data-media-slot="wedding-reception" className="nl-wedding-still">
          <picture>
            <source type="image/webp" srcSet={discoSrcSet} sizes="(max-width:760px) 100vw, 55vw" />
            <Image
              src="/media/weddings/owner/dancefloor-disco-1280.webp"
              alt="Bride and groom dancing beneath a disco ball as guests fill the floor"
              fill
              unoptimized
              sizes="(max-width:760px) 100vw, 55vw"
            />
          </picture>
          <figcaption>Reception dance floor / owner still, cropped</figcaption>
        </figure>
      </section>

      <section className="nl-wedding-edge nl-wedding-jordan" aria-labelledby="jordan-heading">
        <figure className="nl-wedding-jordan-photo img-zoom">
          <Image
            src="/media/redesign/wedding-dj-prep-1280.webp"
            alt="DJ YS preparing the wedding booth before guests arrive"
            fill
            unoptimized
            sizes="(max-width:760px) 100vw, 42vw"
          />
        </figure>
        <div>
          <p className="nl-wedding-label">06 / The person behind the party</p>
          <h2 id="jordan-heading">
            A big-room instinct.
            <em> A personal touch.</em>
          </h2>
          <p>
            Jordan brings the same attention to your first dance that he brings to a building full of people. Listening comes first. The right record follows.
          </p>
          <a className="nl-wedding-text-link" href="/about">
            Meet DJ YS <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </section>

      <MIHServicesReviews context="wedding" />
      <AvailabilityForm initialEventType="Wedding" />
      <ExperienceLinks routeKey="weddings" />
    </main>
  );
}
