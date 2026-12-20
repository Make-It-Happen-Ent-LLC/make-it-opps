'use client';
import Image from 'next/image';
import { useEffect } from 'react';
/** Nonblocking brand entrance and progressive media reveals, based on the approved demo. */
export function DemoEntrance({brand='mih'}:{brand?:'mih'|'djys'}){useEffect(()=>{
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');if(media.matches || !('IntersectionObserver' in window))return;
 const nodes=Array.from(document.querySelectorAll<HTMLElement>('.event-world .px-proof-grid figure, .event-world .sl-night > video, .event-world .ys-wedding-library-grid figure, .noma-home .nm-film'));
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.setAttribute('data-demo-inview','true');observer.unobserve(entry.target)}})},{threshold:.12,rootMargin:'0px 0px -5% 0px'});
 nodes.forEach(node=>{if(node.getBoundingClientRect().top>window.innerHeight){node.classList.add('demo-reveal-media');observer.observe(node)}});
 const showAll=()=>{if(media.matches)nodes.forEach(node=>node.setAttribute('data-demo-inview','true'))};media.addEventListener('change',showAll);
 return()=>{observer.disconnect();media.removeEventListener('change',showAll);nodes.forEach(node=>node.classList.remove('demo-reveal-media'))};
 },[]);
 return <div className="demo-entrance" aria-hidden="true"><div className="demo-entrance-gold"/><div className="demo-entrance-ink"><div className="demo-entrance-content"><Image className={`demo-entrance-logo ${brand==='djys'?'demo-djys-logo':''}`} src={brand==='djys'?'/media/djys-monogram-front-640.webp':'/media/mih-demo-logo-512.webp'} alt="" width={brand==='djys'?640:512} height={brand==='djys'?960:440} unoptimized priority/><div className="demo-entrance-rule"/><span>{brand==='djys'?'DJ YS / JORDAN TOWNSEND':'MAKE IT HAPPEN ENTERTAINMENT'}</span></div></div></div>}
