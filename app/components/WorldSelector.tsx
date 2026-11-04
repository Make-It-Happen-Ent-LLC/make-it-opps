'use client';
import { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { visualWorlds } from '@/lib/visual-worlds';
export function WorldSelector({ showCredentialAssets }: { showCredentialAssets: boolean }) {
  const [active,setActive] = useState(0);
  const world = visualWorlds[active];
  const sportsWithoutCredential = world.id === 'arena' && !showCredentialAssets;
  return <section id="the-rooms" className="world-selector" aria-labelledby="world-title" data-world={world.id}>
    <div className="world-environment" style={{backgroundImage:`url(${sportsWithoutCredential ? '/media/archive/ys-live-stage.webp' : world.image})`, backgroundPosition: world.id === 'weddings' ? 'center 30%' : undefined}} aria-hidden="true" />
    <div className="world-shade" aria-hidden="true" />
    <Image className="world-signature" src="/media/ys-monogram-gold-trim.webp" alt="" aria-hidden="true" width={602} height={900} unoptimized />
    <div className="world-content"><h2 id="world-title">Different worlds.<br /><em>One standard.</em></h2>
      <div className="world-choices" role="group" aria-label="Choose your event world">{visualWorlds.map((item,index)=><button key={item.id} type="button" aria-pressed={index===active} aria-controls="world-caption" onClick={()=>setActive(index)}><span>{item.label}</span><ArrowUpRight aria-hidden="true" /></button>)}</div>
    </div>
    <div id="world-caption" className="world-caption" aria-live="polite" aria-atomic="true"><h3>{sportsWithoutCredential ? 'For the moments that move.' : world.title}</h3><p>{sportsWithoutCredential ? 'Crowd instinct. On cue. In the moment.' : world.detail}</p><a className="rh-button" href={world.href}>Enter {world.label.toLowerCase()} <ArrowUpRight aria-hidden="true" /></a><small>{sportsWithoutCredential ? 'DJ YS on an outdoor stage · media archive' : world.source}</small></div>
  </section>;
}
