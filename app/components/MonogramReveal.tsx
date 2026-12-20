'use client';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { supportsWebGL } from './webgl-support';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
const Canvas=dynamic(()=>import('./MonogramCanvas'),{ssr:false});
export function MonogramReveal(){
 const host=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(false);
 const [ready,setReady]=useState(false);
 const onReady=useCallback(()=>setReady(true),[]);
 const onError=useCallback(()=>{setReady(false);setActive(false)},[]);
 useEffect(()=>{
  if(!supportsWebGL())return;
  const el=host.current;if(!el)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const observer=new IntersectionObserver(([entry])=>setActive(entry.isIntersecting&&!motion.matches&&window.innerWidth>700),{threshold:.5});
  observer.observe(el);const stop=()=>{if(motion.matches)setActive(false)};motion.addEventListener('change',stop);
  return()=>{observer.disconnect();motion.removeEventListener('change',stop)};
 },[]);
 return <div className="nm-monogram-reveal" data-ready={active&&ready} ref={host}><Image src="/media/djys-monogram-studio.webp" alt="DJ YS monogram" fill unoptimized sizes="(max-width:700px) 90vw, 380px"/>{active&&<CanvasErrorBoundary onError={onError}><div className="nm-monogram-canvas"><Canvas onReady={onReady}/></div></CanvasErrorBoundary>}<span>Original mark. Unmistakable presence.</span></div>;
}
