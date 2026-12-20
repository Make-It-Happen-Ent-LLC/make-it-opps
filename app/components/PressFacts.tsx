'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

export const bioShort = 'Jordan Townsend, known as DJ YS (formerly DJ YoungStar), is a Twin Cities DJ and emcee working across arena game nights, live stages, nightclubs, weddings and corporate celebrations. He is an official DJ for the Minnesota Wild and PWHL Minnesota Frost and lead DJ for Be Different (@1bdifferent).';
export const bioLong = 'Jordan Townsend — DJ YS — started as DJ YoungStar in the Twin Cities and has spent his career learning what makes a room move. His game-night work with the Minnesota Wild began in 2020, and he now serves as an official DJ for the Minnesota Wild and PWHL Minnesota Frost and lead DJ for Be Different (@1bdifferent). His sets move easily between house and disco, hip-hop and R&B, throwbacks, Latin and top 40, but the approach never changes: read the people, protect the moments that matter, and build the next record around them. Through Make It Happen Entertainment, Jordan and his team coordinate weddings, corporate events, galas and private celebrations from first inquiry to final song — with clear planning, dependable production and a packed floor. He is based in the Twin Cities and available across Minnesota and beyond.';

const socials = [
  ['Instagram', 'https://www.instagram.com/dj_ys/', '@dj_ys'],
  ['TikTok', 'https://www.tiktok.com/@dj_ys', '@dj_ys'],
  ['YouTube', 'https://www.youtube.com/djyoungstar651', 'djyoungstar651'],
  ['Facebook', 'https://www.facebook.com/YoungStar651', 'YoungStar651'],
] as const;

export function PressFacts({ showCredentialAssets = false }: { showCredentialAssets?: boolean }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(current => current === key ? null : current), 2000);
    } catch { /* Clipboard is optional. */ }
  };
  return <section className="press-facts" aria-labelledby="press-facts-title">
    <p className="pf-kicker">FAST FACTS / FOR PRESS + TALENT BUYERS</p>
    <h2 id="press-facts-title">The short version.</h2>
    <dl className="pf-list">
      <div><dt>Name</dt><dd>Jordan Townsend</dd></div>
      <div><dt>Stage name</dt><dd>DJ YS (formerly DJ YoungStar)</dd></div>
      <div><dt>Based</dt><dd>Twin Cities, Minnesota</dd></div>
      <div><dt>Roles</dt><dd>{showCredentialAssets ? 'Official DJ, Minnesota Wild and PWHL Minnesota Frost · Lead DJ, Be Different (@1bdifferent)' : 'DJ and emcee, Twin Cities'}</dd></div>
      <div><dt>Wild game-night work</dt><dd>Since 2020</dd></div>
      <div><dt>Services</dt><dd>Weddings · Corporate events &amp; galas · Private celebrations · Sports &amp; arena · Live &amp; nightlife · Artist &amp; festival support</dd></div>
      <div><dt>Bookings &amp; press</dt><dd><a href="mailto:opps@makeithappenentllc.com">opps@makeithappenentllc.com</a> (or the contact form)</dd></div>
      <div><dt>Socials</dt><dd>{socials.map(([label, href, handle], index) => <span key={label}>{index > 0 ? ' · ' : ''}{label} <a href={href} target="_blank" rel="noopener noreferrer">{handle}</a></span>)}</dd></div>
    </dl>
    <div className="pf-bios">
      <article>
        <div><span>50-word bio</span><button type="button" onClick={() => copy('short', bioShort)} aria-label="Copy the 50-word bio">{copied === 'short' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied === 'short' ? 'Copied' : 'Copy'}</button></div>
        <p>{bioShort}</p>
      </article>
      <article>
        <div><span>150-word bio</span><button type="button" onClick={() => copy('long', bioLong)} aria-label="Copy the 150-word bio">{copied === 'long' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied === 'long' ? 'Copied' : 'Copy'}</button></div>
        <p>{bioLong}</p>
      </article>
    </div>
  </section>;
}
