"use client";
import Link from "next/link";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "./live-scroll.module.css";
import { ShaderField } from "@/app/components/ShaderField";
import { ArrowMark } from "@/app/components/ArrowMark";

const media = "/media/review/djys/live";
const scenes = [
  { id:"stage", index:"01", label:"Mic", file:"01-mic-master", kicker:"DJ YS / Live performance", title:"On", accent:"stage.", details:"Artist support, opening sets, and late nights shaped by the people in front of the decks.", alt:"DJ YS on the microphone beside the decks, with a crowd behind him" },
  { id:"booth", index:"02", label:"Booth", file:"01-mic-plate", kicker:"02 / From the booth", title:"Before", accent:"the drop.", details:"Look past the decks. The crowd tells you when to hold a record and when to move.", alt:"Turntables in the foreground and the audience beyond the same stage" },
  { id:"decks", index:"03", label:"Decks", file:"02-booth-master", kicker:"03 / At the decks", title:"The next", accent:"record.", details:"A good opening set leaves the next artist an audience that’s already listening.", alt:"DJ YS adjusting his cap and headphones behind the decks under pink and green lights" },
  { id:"after-dark", index:"04", label:"After dark", file:"03-warm-master", kicker:"04 / After dark", title:"Find your", accent:"second wind.", details:"A late set can turn on one record. Leave space for the thing nobody heard coming.", alt:"DJ YS making two peace signs behind the decks against an amber light wall" },
] as const;
const studies = [
  { file:"01-mic-subject", alt:"White-background portrait reference of DJ YS holding a microphone", label:"Microphone / portrait reference", paper:true },
  { file:"02-booth-plate", alt:"The equipment and pink-and-green venue lights, without a figure", label:"The booth / environment", paper:false },
  { file:"02-booth-subject", alt:"White-background portrait reference of DJ YS in purple light", label:"The booth / portrait reference", paper:true },
  { file:"03-warm-plate", alt:"Amber light wall and the edge of a DJ controller, without a figure", label:"After dark / environment", paper:false },
  { file:"03-warm-subject", alt:"White-background portrait reference of DJ YS making peace signs", label:"After dark / portrait reference", paper:true },
] as const;
const stageStudies = [
  { file:"stage-empty.jpg", alt:"DJ decks on an empty stage under purple light", label:"Purple stage / environment", paper:false },
  { file:"stage-duo.jpeg", alt:"Two performers side by side on a white background", label:"Purple stage / duo reference", paper:true },
  { file:"stage-left.jpeg", alt:"Isolated left-hand performer on a white background", label:"Purple stage / left portrait reference", paper:true },
  { file:"stage-right.jpeg", alt:"Isolated right-hand performer on a white background", label:"Purple stage / right portrait reference", paper:true },
] as const;

export function LiveStory() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(section);
    mm.add({ animate:"(prefers-reduced-motion: no-preference)", mobile:"(max-width: 759px)" }, context => {
      if (!context.conditions?.animate) return;
      const mobile = !!context.conditions.mobile;
      const stages = gsap.utils.toArray<HTMLElement>("[data-live-scene]", section);
      const layers = stages.map(stage => stage.querySelector<HTMLElement>("[data-live-layer]"));
      const images = layers.map(layer => layer?.querySelector("img"));
      const copy = stages.map(stage => stage.querySelector<HTMLElement>("[data-live-copy]"));
      if (layers.some(layer=>!layer) || images.some(image=>!image) || copy.some(element=>!element)) return;
      images.forEach(image=>{if(image?.complete && image.naturalWidth) image.parentElement?.setAttribute("data-image-ready","true");});
      section.dataset.scrollScene = "active";
      const timeline = gsap.timeline({
        defaults:{ ease:"none" },
        scrollTrigger:{ trigger:section,start:"top top",end:()=>`+=${Math.max(0, section.offsetHeight - window.innerHeight)}`,scrub:mobile ? .2 : .38,invalidateOnRefresh:true },
      });
      for (let i=0;i<layers.length;i++) {
        const layer=layers[i]!, text=copy[i]!;
        const mask=i===1?"inset(0% 0% 0% 100%)":"inset(100% 0% 0% 0%)";
        gsap.set(layer,{clipPath:i===0?"inset(0% 0% 0% 0%)":mask});
        gsap.set(text,{autoAlpha:i===0?1:0,y:i===0?0:mobile?12:25,visibility:i===0?"visible":"hidden"});
        timeline.fromTo(images[i]!,{scale:1.025,yPercent:0},{scale:1.07,yPercent:i%2?1.4:-1.4,duration:1,immediateRender:false},i);
        if(i>0){
          const start=i-.28;
          timeline.to(layer,{clipPath:"inset(0% 0% 0% 0%)",duration:.44,ease:"power2.inOut"},start);
          timeline.to(copy[i-1],{autoAlpha:0,y:mobile?-8:-16,duration:.2},start);
          timeline.to(text,{autoAlpha:1,y:0,duration:.22,ease:"power2.out"},i-.12);
        }
      }
      let last = -1;
      timeline.eventCallback("onUpdate",()=>{
        const next=Math.min(scenes.length-1,Math.max(0,Math.floor(timeline.time()+.12)));
        if(next!==last){last=next;setActive(next);}
      });
      return ()=>{delete section.dataset.scrollScene;};
    });
    return ()=>mm.revert();
  }, []);
  return <div className={s.story}>
    <div ref={root} className={s.reel} aria-label="Live performance sequence">
      <div className={s.viewport}>
        {scenes.map((scene,i)=><article className={s.scene} data-live-scene={scene.id} key={scene.id} aria-labelledby={`live-title-${scene.id}`}>
          <figure className={s.layer} data-live-layer>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${media}/${scene.file}.jpeg`} alt={scene.alt} width={2048} height={1152} fetchPriority={i===0?"high":"low"} loading={i<2?"eager":"lazy"} onLoad={event=>event.currentTarget.parentElement?.setAttribute("data-image-ready","true")}/>
          </figure>
          <div className={s.copy} data-live-copy>
            <p className={s.kicker}>{scene.kicker}</p>
            {i===0?<h1 id={`live-title-${scene.id}`}>{scene.title}<br/><em>{scene.accent}</em></h1>:<h2 id={`live-title-${scene.id}`}>{scene.title}<br/><em>{scene.accent}</em></h2>}
            <p className={s.description}>{scene.details}</p>
          </div>
        </article>)}
        <ShaderField tone="violet"/>
        <div className={s.rail}>
          <p className={s.progress} aria-hidden="true"><b className={s.count}>{scenes[active].index}/04</b><span>{scenes[active].label}</span></p>
          <a className={s.book} href="#booking-dates">Discuss a live set <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8" stroke="currentColor"/></svg></a>
          <Link className={s.explore} href="/music">Explore Music <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8" stroke="currentColor"/></svg></Link>
        </div>
      </div>
    </div>
    <details className={s.studies}>
      <summary><span><span className={s.kicker}>Source notes</span><strong>Stage and portrait studies</strong></span><span aria-hidden="true"><ArrowMark direction="down" /></span></summary>
      <p>Original stage plates and white-background portrait references, including a separate two-performer setup.</p>
      <div className={s.studyGrid}>{studies.map(study=><figure key={study.file} data-paper={study.paper?"true":undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${media}/${study.file}.jpeg`} alt={study.alt} width={2048} height={1152} loading="lazy"/>
        <figcaption>{study.label}</figcaption>
      </figure>)}</div>
      <h3 className={s.studiesSubheading}>Purple stage setup</h3>
      <div className={s.studyGrid}>{stageStudies.map(study=><figure key={study.file} data-paper={study.paper?"true":undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${media}/${study.file}`} alt={study.alt} width={2048} height={1152} loading="lazy"/>
        <figcaption>{study.label}</figcaption>
      </figure>)}</div>
    </details>
  </div>;
}
