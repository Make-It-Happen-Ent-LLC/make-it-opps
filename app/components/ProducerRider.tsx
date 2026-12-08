'use client';
import Link from 'next/link';

const sections = [
  ['Artist', 'Jordan Townsend (DJ YS), Official DJ of the Minnesota Wild. Bookings through Make It Happen Entertainment LLC.'],
  ['Stage, patch and power', 'Confirm the available performance footprint, house stereo inputs, wireless microphones and dedicated electrical service with your producer. Final equipment and dimensions depend on the event and venue.'],
  ['Vendor onboarding', 'Send the legal certificate holder, insurance requirements and procurement deadline to Jordan. W-9 and COI availability and terms must be confirmed for the engagement.'],
];
export function ProducerRider() {
  function download() {
    const content = ['DJ YS | Producer & Tech Rider Summary', 'Planning draft. Not a confirmed technical rider or booking.', ...sections.map(([label,body])=>label+'\n'+body), 'Performance material: '+new URL('/music',window.location.origin).href].join('\n\n');
    const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download='DJ-YS-Producer-Summary.txt';
    document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="flagship-producer" aria-label="Producer and technical summary">
    <h3>Producer &amp; Tech Rider Summary</h3><p>Planning draft. Confirm details with Jordan and the venue before production.</p>
    <dl>{sections.map(([label,body])=><div key={label}><dt>{label}</dt><dd>{body}</dd></div>)}</dl>
    <p><Link href="/music">Browse the DJ YS performance archive ↗</Link></p>
    <button type="button" onClick={download}>Download producer summary ↗</button>
  </section>;
}
