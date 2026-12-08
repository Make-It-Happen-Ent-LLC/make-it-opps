'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ScrollVideo } from './ScrollVideo';
const items = [
  ['Arena','video','/media/drive/us-bank-stadium.mp4','/media/drive/us-bank-stadium-poster.jpg','Inside U.S. Bank Stadium'],
  ['Arena','image','/media/selected/arena-jersey-20.jpeg','','Arena booth perspective'],
  ['Arena','image','/media/dj-ys-wild-on-ice.jpeg','','DJ YS on the ice'],
  ['Arena','image','/media/field-notes/arena-booth.webp','','Behind the arena decks'],
  ['Wedding','video','/media/weddings/website-select-first-dance.mp4','/media/weddings/website-select-first-dance-poster.webp','First dance'],
  ['Wedding','image','/media/redesign/wedding-dj-smile-1280.webp','','DJ YS at a wedding reception'],
  ['Wedding','video','/media/selected/wedding-ceremony.mp4','/media/selected/wedding-ceremony-poster.jpg','Outdoor ceremony'],
  ['Wedding','video','/media/selected/outdoor-dance-floor.mp4','/media/selected/outdoor-dance-floor-poster.jpg','Outdoor dance floor'],
  ['Wedding','video','/media/selected/wedding-loft-first-dance.mp4','/media/selected/wedding-loft-first-dance-poster.jpg','First dance in a loft venue'],
  ['Corporate','image','/media/redesign/corporate-ces-wide-1280.webp','','DJ YS at CES'],
  ['Corporate','image','/media/drive/corporate-yahoo-1280.webp','','Yahoo event'],
  ['Corporate','image','/media/drive/corporate-verizon-1280.webp','','Verizon event'],
  ['Corporate','video','/media/selected/ces-audiocu-portrait.mp4','/media/selected/ces-audiocu-poster.jpg','AudioCu at CES'],
  ['Corporate','video','/media/selected/corporate-namm-booth.mp4','/media/selected/corporate-namm-booth-poster.jpg','NAMM Show booth set, Anaheim'],
  ['Live','image','/media/field-notes/soundset-stage.webp','','Outdoor festival stage'],
  ['Live','image','/media/field-notes/first-avenue-clean.webp','','First Avenue performance'],
  ['Live','video','/media/archive/reel-01.mp4','/media/archive/poster-01.webp','Club performance'],
  ['Live','video','/media/archive/reel-17.mp4','/media/archive/poster-17.webp','DJ YS at the controller'],
  ['Live','video','/media/selected/live-palace-opening-set.mp4','/media/selected/live-palace-opening-set-poster.jpg','The Palace, opening set'],
  ['Private','image','/media/archive/ys-private-event.webp','','Private event atmosphere'],
  ['Private','image','/media/archive/ys-packed-room.webp','','A full dance floor'],
  ['Private','video','/media/selected/private-party-packed-room.mp4','/media/selected/private-party-packed-room-poster.jpg','A packed private party'],
] as const;
const filters=['All','Arena','Wedding','Corporate','Live','Private'] as const;

const archiveSizes = '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw';

export function MediaArchive() {
  const [filter,setFilter]=useState<(typeof filters)[number]>('All');
  const [warmItems,setWarmItems]=useState<ReadonlySet<string>>(()=>new Set());
  const results=useRef<HTMLDivElement>(null);
  const visibleItems=items.filter(item=>filter==='All'||item[0]===filter);

  useEffect(()=>{
    const cards = results.current?.querySelectorAll<HTMLElement>('[data-archive-key]');
    if(!cards?.length)return;
    const warm = (keys: string[]) => setWarmItems(previous=>{
      const unseen=keys.filter(key=>!previous.has(key));
      return unseen.length?new Set([...previous,...unseen]):previous;
    });
    if(typeof IntersectionObserver==='undefined'){
      warm(Array.from(cards,node=>node.dataset.archiveKey ?? ''));
      return;
    }
    const observer=new IntersectionObserver(entries=>{
      const keys:string[]=[];
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const key=(entry.target as HTMLElement).dataset.archiveKey;
        if(key)keys.push(key);
        observer.unobserve(entry.target);
      }
      if(keys.length)warm(keys);
    },{rootMargin:'250px 0px'});
    for(const card of cards)observer.observe(card);
    return ()=>observer.disconnect();
  },[filter]);

  const choose=(value:(typeof filters)[number])=>{
    setFilter(value);
    requestAnimationFrame(()=>results.current?.scrollIntoView({block:'start',behavior:'instant'}));
  };

  return <section className="media-archive" id="archive" aria-labelledby="archive-title">
    <header><p>THE ARCHIVE</p><h2 id="archive-title">See the room in motion.</h2><p>Selected performance moments from the DJ YS archive.</p></header>
    <div className="archive-filters" role="group" aria-label="Filter media">
      {filters.map(value=><button type="button" key={value} aria-pressed={filter===value} onClick={()=>choose(value)}>{value}</button>)}
    </div>
    <p className="archive-results-count" role="status">{filter==='All'?'All experiences':filter} / {visibleItems.length} selections</p>
    <div ref={results} className="archive-grid">
      {visibleItems.map(([room,kind,src,poster,label])=>{
        const warm=warmItems.has(src);
        return <figure key={src} data-archive-key={src} data-media-slot={`archive-${items.findIndex(item=>item[2]===src)}`}>
          <div className="archive-media">
            {kind==='video'?<ScrollVideo src={src} poster={poster} label={label} posterReady={warm}/>:<Image src={src} alt={label} fill sizes={archiveSizes} loading={warm?'eager':'lazy'}/>}
          </div>
          <figcaption><span>{room}</span>{label}</figcaption>
        </figure>;
      })}
    </div>
  </section>;
}
