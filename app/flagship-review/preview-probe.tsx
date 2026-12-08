'use client';

import { useEffect } from 'react';
import { shiftWindow, type LayoutShiftSample } from '@/lib/flagship-metrics';

export function PreviewProbe() {
  useEffect(()=>{
    const params=new URLSearchParams(location.search);
    if(window.parent===window||!params.has('flagship_probe'))return;
    const attempt=Number(params.get('flagship_probe'));
    const requestedWidth=Number(params.get('width'));
    if(!Number.isSafeInteger(attempt)||attempt<0||![320,375,390,768,1024,1280].includes(requestedWidth))return;
    let lcp:number|null=null;
    const shifts:LayoutShiftSample[]=[];
    const observers:PerformanceObserver[]=[];
    if(typeof PerformanceObserver!=='undefined'){
      for(const type of ['largest-contentful-paint','layout-shift']){
        if(!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
        const observer=new PerformanceObserver(list=>{
          for(const entry of list.getEntries()){
            if(type==='largest-contentful-paint')lcp=entry.startTime;
            else shifts.push(entry as PerformanceEntry & LayoutShiftSample);
          }
        });
        observer.observe({type,buffered:true});
        observers.push(observer);
      }
    }
    const send=()=>window.parent.postMessage({type:'djys-flagship-lab-v1',attempt,requestedWidth,width:innerWidth,lcp,cls:shiftWindow(shifts),requests:performance.getEntriesByType('resource').length,observedMs:performance.now()},location.origin);
    const windows=[2000,4500].map(ms=>window.setTimeout(send,Math.max(0,ms-performance.now())));
    return()=>{ for(const timeout of windows)window.clearTimeout(timeout); for(const observer of observers)observer.disconnect(); };
  },[]);
  return null;
}
