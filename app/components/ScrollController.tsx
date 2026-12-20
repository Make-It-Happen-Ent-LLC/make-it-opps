'use client';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { supportsWebGL } from './webgl-support';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
const Controller=dynamic(()=>import('./ControllerCanvas'),{ssr:false});
export function ScrollController(){
 const host=useRef<HTMLDivElement>(null);const [active,setActive]=useState(false);const [progress,setProgress]=useState(0);
 useEffect(()=>{
  if(!supportsWebGL()||(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)return;
  const el=host.current;const section=el?.closest('section');if(!el||!section)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');let raf=0;let visible=false;
  const update=()=>{raf=0;if(!visible||document.hidden){setActive(false);return;}const rect=section.getBoundingClientRect();setActive(visible&&rect.top<=0&&rect.bottom>=window.innerHeight&&!motion.matches&&window.innerWidth>700);setProgress(Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height-window.innerHeight))))};
  const scroll=()=>{if(!raf)raf=requestAnimationFrame(update)};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)setActive(false);scroll()},{threshold:.1});observer.observe(el);
  const change=()=>{if(!visible)setActive(false);scroll()};
  document.addEventListener('visibilitychange',scroll);window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',change);motion.addEventListener('change',change);
  return()=>{document.removeEventListener('visibilitychange',scroll);observer.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',change);motion.removeEventListener('change',change)};
 },[]);
 return <div className="nm-controller" ref={host}><Image src="/media/djys-flx10-poster.webp" alt="DJ controller with DJ YS monograms on both jog wheels" fill unoptimized sizes="(max-width:700px) 95vw,70vw"/>{active&&<CanvasErrorBoundary><div className="nm-controller-canvas"><Controller progress={progress}/></div></CanvasErrorBoundary>}</div>;
}
