'use client';

import { useEffect, useRef, useState } from 'react';

const viewports = [320,375,390,768,1024,1280] as const;
type Metrics = {width:number;lcp:number|null;cls:number;requests:number;observedMs:number};

export function FlagshipReview() {
  const [width,setWidth]=useState<number>(390);
  const [attempt,setAttempt]=useState(0);
  const [metrics,setMetrics]=useState<Metrics|null>(null);
  const frame=useRef<HTMLIFrameElement>(null);

  useEffect(()=>{
    const read=(event:MessageEvent)=>{
      if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow)return;
      const data=event.data;
      if(data?.type!=='djys-flagship-lab-v1'||data.attempt!==attempt||data.requestedWidth!==width)return;
      if(!Number.isFinite(data.width)||!Number.isFinite(data.cls)||!Number.isFinite(data.requests)||!Number.isFinite(data.observedMs))return;
      setMetrics({width:data.width,lcp:Number.isFinite(data.lcp)?data.lcp:null,cls:data.cls,requests:data.requests,observedMs:data.observedMs});
    };
    window.addEventListener('message',read);
    return()=>window.removeEventListener('message',read);
  },[attempt,width]);

  return <main style={{padding:'20px',background:'#141310',color:'#f4f1ea',minHeight:'100vh',font:'16px/1.5 system-ui'}}>
    <h1>Flagship browser review</h1>
    <p>Exact hosted preview in a same-origin frame. Timings are local to this browser, without mobile CPU or network throttling. This is not field INP or a Lighthouse score.</p>
    <div style={{display:'flex',flexWrap:'wrap',gap:12,alignItems:'center'}}>
      <label>Viewport <select value={width} onChange={event=>{setMetrics(null);setWidth(Number(event.currentTarget.value));}}>{viewports.map(w=><option key={w} value={w}>{w} px</option>)}</select></label>
      <button type="button" onClick={()=>{setMetrics(null);setAttempt(x=>x+1)}}>Reload frame</button>
    </div>
    <output style={{display:'block',marginBlock:12}} aria-live="polite">{metrics
      ? [`Measured viewport ${metrics.width}px`,`LCP ${metrics.lcp===null?'not reported':Math.round(metrics.lcp)+' ms'}`,`Session-window CLS ${metrics.cls.toFixed(4)}`,`${metrics.requests} fetched resources`,`observed ${Math.round(metrics.observedMs)} ms`].join(' · ')
      : 'Observing the preview frame…'}</output>
    <div style={{overflowX:'auto'}}><iframe key={width+'-'+attempt} ref={frame} width={width} height={width<700?844:900} title="DJ YS preview at selected width" src={'/?flagship_probe='+attempt+'&width='+width} style={{display:'block',boxSizing:'content-box',border:'1px solid #b8b3a8',background:'#141310'}} /></div>
  </main>;
}
