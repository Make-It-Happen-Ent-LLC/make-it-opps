import Image from 'next/image';
import './editorial-proof-film.css';

const company = 'https://www.makeithappenentllc.com/';
const reviews = 'https://www.thebash.com/eventdj/djyoungstar/feedback';
const interview = 'https://sportplaylists.com/stadium-dj-of-the-week-71-jordan-townsend-minnesota-wild/';

export const flagshipAuthority = 'Official DJ of the Minnesota Wild. Twin Cities wedding, arena and corporate DJ & emcee. 20 years of experience and more than 100 corporate events.';

const credits = [
  'Minnesota Wild (Official DJ)', 'Minnesota Vikings events', 'Minnesota Twins events',
  'Minnesota Golden Gophers events', 'Red Bull', 'Yahoo', 'Amazon',
  'Fox 9 at the Minnesota State Fair', 'Mall of America', 'Barack Obama’s first presidential inauguration',
] as const;

export function EditorialProof() {
  return (
    <section className="dj-proof-film" aria-labelledby="flagship-credits">
      <div className="dj-proof-film-inner">
        <div className="dj-proof-feature">
          <div className="dj-proof-story">
            <p className="dj-proof-kicker"><span aria-hidden="true">01</span> / A cue from the arena</p>
            <h2 id="flagship-credits">When the<br/>{' '}Wild score.</h2>
            <p className="dj-proof-deck">Jordan puts on <em>“Shout”</em> by the Isley Brothers.</p>
            <a className="dj-proof-source" href={interview}>Read Jordan’s arena interview <span aria-hidden="true">→</span></a>
          </div>
          <figure className="dj-proof-still">
            <div className="dj-proof-image">
              <Image src="/media/dj-ys-wild-on-ice.jpeg" alt="Jordan Townsend in a Minnesota Wild jersey at the entrance to the ice" fill unoptimized sizes="(max-width:700px) 100vw, 52vw" loading="lazy" fetchPriority="low" />
            </div>
            <figcaption>Jordan Townsend <span aria-hidden="true">/</span> Minnesota Wild</figcaption>
          </figure>
        </div>
        <div className="dj-proof-witnesses" aria-label="Client reviews from other rooms">
          <figure><blockquote cite={reviews}>“He played the right songs at the right times”</blockquote><figcaption><a href={reviews}>Devin C. · Wedding reception, Hillman</a></figcaption></figure>
          <figure><blockquote cite={reviews}>“Guests danced all night and had so much fun on the dance floor.”</blockquote><figcaption><a href={reviews}>Leila K. · Minnesota Opera gala</a></figcaption></figure>
        </div>
        <details className="dj-proof-credits">
          <summary>Selected career credits</summary>
          <ul aria-label="Selected career credits">{credits.map(credit=><li key={credit}>{credit}</li>)}</ul>
          <p>Career credits via <a href={company}>Make It Happen Entertainment</a>; historical appearances do not imply endorsement.</p>
        </details>
      </div>
    </section>
  );
}
