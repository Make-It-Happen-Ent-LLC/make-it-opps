import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { StudioPhoto } from './StudioPhoto';

export function ArtistWorld({ showCredentialAssets = false }: { showCredentialAssets?: boolean }) {
  return <section className="aw-artist" aria-labelledby="artist-world-title" id="artist">
    <Image className="aw-environment" src="/media/artist-world/bronze-1536.webp" alt="" fill sizes="100vw" loading="lazy" />
    <p className="st-label aw-label"><span>(03)</span>The person behind the set</p>
    <h2 id="artist-world-title" className="aw-title" aria-label="Prepared with care. Played by instinct.">
      <span>Prepared</span><span>with care.</span>
      <em><span>Played by</span><span>instinct.</span></em>
    </h2>
    <figure className="aw-portrait">
      <div><StudioPhoto name="artist-smile" alt="Jordan Townsend, DJ YS, smiling as he adjusts his cap behind the decks" sizes="(max-width:760px) 86vw, 35vw" position="center 25%" /></div>
      <figcaption>Jordan Townsend / DJ YS</figcaption>
    </figure>
    <div className="aw-story">
      <p>Jordan Townsend. DJ YS. Formerly DJ YoungStar. From the arena booth to your first dance, the approach stays personal: listen closely, prepare thoughtfully, and give the room something to remember.</p>
      <div className="aw-actions"><Link className="st-button" href="/about">Meet Jordan<ArrowUpRight aria-hidden="true" /></Link><Link className="st-text-link" href="/music">Listen to the music<ArrowUpRight aria-hidden="true" /></Link></div>
      {showCredentialAssets && <Link className="st-text-link aw-sources" href="/press#published-credentials-title">Published career sources<ArrowUpRight aria-hidden="true" /></Link>}
    </div>
  </section>;
}
