'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import { heroEntryScenes, heroBookingHref } from '@/lib/djys-hero-scenes';
import styles from './motion-gallery.module.css';

const modes=['Full color','Dither','ASCII'] as const;
const glyphs=' .:-=+*#%@';
const motionQuery='(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)';
function canUseMotion(){return matchMedia(motionQuery).matches && !(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;}
function subscribeMotion(fn:()=>void){const m=matchMedia(motionQuery);m.addEventListener('change',fn);return ()=>m.removeEventListener('change',fn);}
export function MotionGallery(){
 const root=useRef<HTMLElement>(null), track=useRef<HTMLDivElement>(null), art=useRef<HTMLDivElement>(null), canvas=useRef<HTMLCanvasElement>(null);
 const trail=useRef<HTMLSpanElement[]>([]);
 const shader=useRef<HTMLCanvasElement>(null), navigation=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(navigation.current)clearTimeout(navigation.current)},[]);
 const [chosen,setChosen]=useState(0),[mode,setMode]=useState(0),[smooth,setSmooth]=useState(false);
 const eligible=useSyncExternalStore(subscribeMotion,canUseMotion,()=>false),[leaving,setLeaving]=useState(false);
 const room=heroEntryScenes[chosen];
 const shot=room.id==='arena'?{...room,poster:'/media/editorial/arena-from-the-stands.webp',alt:'DJ YS in his number 20 jersey overlooking the ice and a full arena',position:'center 54%'}:room;
 useEffect(()=>{
  if(!smooth||!eligible)return;
  let dead=false, stop:(()=>void)|undefined;
  import('lenis').then(({default:Lenis})=>{
   if(dead)return;
   const lenis=new Lenis({autoRaf:true,smoothWheel:true,anchors:false,prevent:(e:HTMLElement)=>!!e.closest('[data-lenis-prevent],input,textarea,select,dialog,[role="dialog"]')});
   stop=()=>lenis.destroy();
  }).catch(()=>setSmooth(false));
  return ()=>{dead=true;stop?.()};
 },[smooth,eligible]);
 useEffect(()=>{
  const section=root.current;if(!section)return;
  const visible=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.setAttribute('data-motion-seen','');visible.unobserve(e.target);}
  }),{threshold:.22});
  section.querySelectorAll('[data-motion-reveal]').forEach(e=>visible.observe(e));
  // Never intercept scrolling; sample only while this artwork is in view.
  if(!eligible)return ()=>visible.disconnect();
  let active=false,frame=0;
  const tick=()=>{frame=0;if(!active||!art.current)return;
   const rect=section.getBoundingClientRect();
   const progress=Math.min(1,Math.max(0,(innerHeight-rect.top)/(innerHeight+rect.height)));
   art.current.style.setProperty('--progress',String(progress));
  };
  const request=()=>{if(active&&!frame)frame=requestAnimationFrame(tick);};
  const sectionObserver=new IntersectionObserver(([e])=>{active=e.isIntersecting;request();});
  sectionObserver.observe(section);
  addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});
  return ()=>{visible.disconnect();sectionObserver.disconnect();cancelAnimationFrame(frame);removeEventListener('scroll',request);removeEventListener('resize',request);};
 },[eligible]);

 useEffect(()=>{
  const surface=shader.current;if(!eligible||!surface)return;
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;observer.disconnect();
   const gl=surface.getContext('webgl',{alpha:false,preserveDrawingBuffer:true,antialias:false,powerPreference:'low-power'});
   if(!gl)return;
   function compile(type:number, code:string){
    const o=gl!.createShader(type);if(!o)return null;
    gl!.shaderSource(o,code);gl!.compileShader(o);
    if(!gl!.getShaderParameter(o,gl!.COMPILE_STATUS)){gl!.deleteShader(o);return null;}return o;
   }
   const vert=compile(gl.VERTEX_SHADER,'attribute vec2 pos; void main(){gl_Position=vec4(pos,0.,1.);}');
   const frag=compile(gl.FRAGMENT_SHADER,'precision mediump float; void main(){vec2 p=gl_FragCoord.xy/vec2(320.,180.);float k=.5+.5*sin(10.*length(p-vec2(.72,.52))+p.x*8.-p.y*6.);float r=smoothstep(.18,.92,p.x+p.y*.34);gl_FragColor=vec4(mix(vec3(.04,.08,.09),vec3(.41,.58,.28),r*.65+k*.25),1.);}');
   const program=gl.createProgram(), buffer=gl.createBuffer();
   if(!vert||!frag||!program||!buffer)return;
   gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
   if(gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    gl.viewport(0,0,320,180);gl.drawArrays(gl.TRIANGLES,0,3);surface.dataset.ready='1';
   }
   gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vert);gl.deleteShader(frag);
  });
  observer.observe(surface);
  return ()=>{observer.disconnect();delete surface.dataset.ready;};
 },[eligible]);

 useEffect(()=>{
  if(mode===0)return;
  const target=canvas.current;if(!target)return;
  const ctx=target.getContext('2d');if(!ctx)return;
  let alive=true;const img=new window.Image();img.src=shot.poster;
  img.onload=()=>{if(!alive)return;
   const w=90,h=42;const sample=document.createElement('canvas');sample.width=w;sample.height=h;
   const source=sample.getContext('2d');if(!source)return;
   const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
   const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
   source.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);
   const {data}=source.getImageData(0,0,w,h);
   target.width=720;target.height=420;
   ctx.fillStyle='#090b0c';ctx.fillRect(0,0,720,420);ctx.font='11px monospace';ctx.textBaseline='top';
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;const light=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
    if(mode===1){const threshold=[32,160,224,96][(y%2)*2+x%2];ctx.fillStyle=light>threshold?'#d9ebb7':'#1a2623';ctx.fillRect(x*8,y*10,7,9);}
    else{ctx.fillStyle='rgb('+[120+Math.floor(light/2),152+Math.floor(light/3),138+Math.floor(light/3)].join(',')+')';ctx.fillText(glyphs[Math.floor(light*(glyphs.length-1)/255)],x*8,y*10);}
   }
   target.dataset.ready='1';
  };
  return ()=>{alive=false;delete target.dataset.ready};
 },[mode,shot.poster]);
 const choose=(index:number)=>{
  if(index===chosen)return;
  const doc=document as Document & {startViewTransition?:(fn:()=>void)=>unknown};
  if(eligible&&typeof doc.startViewTransition==='function')doc.startViewTransition(()=>flushSync(()=>setChosen(index)));
  else setChosen(index);
 };
 return <section ref={root} className={styles.section} aria-labelledby="motion-gallery-title">
  <div className={styles.head}>
   <span className={styles.eyebrow} data-motion-reveal>DJ YS / THE ROOM STUDIES</span>
   <h2 id="motion-gallery-title" aria-label="Four rooms. One instinct." data-motion-reveal><span aria-hidden="true"><b>Four</b> <b>rooms.</b></span><span aria-hidden="true"><b>One</b> <b>instinct.</b></span></h2>
   <p>Different crowds. Different cues. Always read the room.</p>
  </div>
  <div className={styles.stage} ref={art} data-fx={eligible?'on':'off'} onPointerMove={e=>{
   if(!eligible||e.pointerType!=='mouse')return;
   const rect=e.currentTarget.getBoundingClientRect();const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
   const style=e.currentTarget.style;style.setProperty('--mx',x*100+'%');style.setProperty('--my',y*100+'%');
   style.setProperty('--rx',(y-.5)*-12+'deg');style.setProperty('--ry',(x-.5)*16+'deg');
   const marks=trail.current;for(let i=marks.length-1;i>=1;i--){marks[i].style.left=marks[i-1].style.left;marks[i].style.top=marks[i-1].style.top;marks[i].style.opacity=String((1-i/marks.length)*.3)}
   if(marks[0]){marks[0].style.left=x*100+'%';marks[0].style.top=y*100+'%';marks[0].style.opacity='.42';}
  }} onPointerLeave={e=>{
   e.currentTarget.style.removeProperty('--rx');e.currentTarget.style.removeProperty('--ry');e.currentTarget.style.removeProperty('--mx');e.currentTarget.style.removeProperty('--my');
   trail.current.forEach(el=>el.style.opacity='0');
  }}>
   <div className={styles.depth} aria-hidden="true"/><canvas className={styles.shader} ref={shader} width={320} height={180} aria-hidden="true"/>
   <figure className={styles.frame}>
    <Image key={shot.poster} src={shot.poster} alt={shot.alt} fill unoptimized sizes="(max-width: 720px) 92vw, 68vw" style={{objectFit:'cover',objectPosition:shot.position}} />
    <canvas key={shot.poster+mode} hidden={mode===0} ref={canvas} aria-hidden="true" />
    <span className={styles.torch} aria-hidden="true"/>
    <span className={styles.curtain} key={chosen} aria-hidden="true"/>
   </figure>
   <div className={styles.plate} aria-hidden="true"><span>YS</span><small>LIVE SIGNAL</small></div>
   <div className={styles.trail} aria-hidden="true">{Array.from({length:5},(_,i)=><span key={i} ref={el=>{if(el)trail.current[i]=el}} style={{backgroundImage:'url('+shot.poster+')'}}/>)}</div>
   <div className={styles.caption} aria-live="polite"><span>0{chosen+1} / 0{heroEntryScenes.length}</span><strong>{shot.label}</strong></div>
  </div>
  <div className={styles.tools}>
   <div className={styles.renderModes} aria-label="Image rendering">{modes.map((m,i)=><button key={m} type="button" aria-pressed={mode===i} onClick={()=>setMode(i)}>{m}</button>)}</div>
   {eligible&&<button type="button" aria-pressed={smooth} onClick={()=>setSmooth(v=>!v)}>{smooth?'Smooth scroll on':'Use smooth scroll'}</button>}
  </div>
  <div className={styles.track} ref={track} data-lenis-prevent aria-label="Select a room">
   {heroEntryScenes.map((scene,i)=><button className={styles.tile} key={scene.id} type="button" aria-pressed={i===chosen} onClick={()=>choose(i)}
    onPointerMove={e=>{if(eligible&&e.pointerType==='mouse'){const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--tx',(e.clientX-r.left-r.width/2)*.055+'px');e.currentTarget.style.setProperty('--ty',(e.clientY-r.top-r.height/2)*.11+'px');}}}
    onPointerLeave={e=>{e.currentTarget.style.removeProperty('--tx');e.currentTarget.style.removeProperty('--ty');}}>
    <span>0{i+1}</span><span>{scene.label}</span></button>)}
  </div>
  <div className={styles.actions}><a href={shot.explore} onClick={event=>{if(!eligible||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;event.preventDefault();if(navigation.current)return;setLeaving(true);navigation.current=setTimeout(()=>{navigation.current=null;setLeaving(false);location.assign(shot.explore)},220);}}>Explore {shot.label} <span aria-hidden="true">↗</span></a><a href={heroBookingHref(shot.id)}>Check my date <span aria-hidden="true">↗</span></a></div>
  {leaving&&<div className={styles.pageCurtain} aria-hidden="true"/>}
 </section>;
}
