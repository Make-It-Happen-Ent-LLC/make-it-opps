'use client';
import { useState } from 'react';
import Link from 'next/link';
const sports = ['Sports & arenas', 'Live stages', 'Crowd connection', 'Twin Cities roots'];
const corporate = ['Weddings', 'Company celebrations', 'Brand events', 'Private parties'];
function Track({ items, duplicate = false }: { items: string[]; duplicate?: boolean }) { return <ul className="ys-marquee-track" aria-hidden={duplicate || undefined}>{items.map(item => <li key={item}>{item}<span className="ys-marquee-divider" aria-hidden="true"/></li>)}</ul> }
export function CredentialMarquee(){const [paused,setPaused]=useState(false);return <section className="ys-credential-marquee" aria-label="DJ YS event experiences" data-paused={paused}><div className="ys-marquee-bands"><div className="ys-marquee-band"><div className="ys-marquee"><Track items={sports}/><Track items={sports} duplicate/></div></div><div className="ys-marquee-band ys-marquee-reverse"><div className="ys-marquee"><Track items={corporate}/><Track items={corporate} duplicate/></div></div></div><div className="ys-marquee-tools"><Link href="/press#published-credentials-title">Read the story</Link><button type="button" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?'Play moving text':'Pause moving text'}</button></div></section>}
