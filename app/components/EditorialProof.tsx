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
  return <section className="flagship-proof" aria-labelledby="flagship-credits">
    <p className="flagship-eyebrow" id="flagship-credits">From arenas to mainrooms and brand activations</p>
    <ul>{credits.map(credit=><li key={credit}>{credit}</li>)}</ul>
    <p className="flagship-proof-source">Historical credits from <a href={company}>Make It Happen Entertainment</a>. No current partnership or endorsement implied.</p>
    <div className="flagship-proof-grid">
      <figure>
        <blockquote cite={reviews}>“He played the right songs at the right times”</blockquote>
        <figcaption>Devin C. · Wedding reception in Hillman, Minnesota · <a href={reviews}>Verified booking review</a></figcaption>
      </figure>
      <figure>
        <blockquote cite={reviews}>“Guests danced all night and had so much fun on the dance floor.”</blockquote>
        <figcaption>Leila K. · Minnesota Opera gala, Minneapolis · <a href={reviews}>Verified booking review</a></figcaption>
      </figure>
      <figure>
        <p>Jordan explains how he shapes the atmosphere on Minnesota Wild game nights.</p>
        <figcaption>Minnesota Wild · Arena experience · <a href={interview}>Read Jordan’s interview</a></figcaption>
      </figure>
    </div>
  </section>;
}
