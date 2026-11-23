"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { defineCatalog } from "@json-render/core";
import type { Spec } from "@json-render/core";
import { schema } from "@json-render/react/schema";
import { defineRegistry } from "@json-render/react";
import { NextAppProvider, PageRenderer } from "@json-render/next";
import { z } from "zod";
import { AvailabilityForm } from "./AvailabilityForm";
import {
  buildCorporateSpec, corporateSegmentSchema, defaultCorporateContent, deterministicSegment,
  type CorporateContent, type CorporateSegment,
} from "@/lib/corporate-experience";

const slideSchema=z.object({
  kind:z.enum(["image","video"]),
  src:z.string(),
  poster:z.string().optional(),
  alt:z.string(),
  label:z.string(),
  caption:z.string(),
});

const catalog=defineCatalog(schema,{
  components:{
    CorporateLayout:{props:z.object({}),slots:["default"],description:"Corporate experience section container."},
    CorporateHeading:{props:z.object({eyebrow:z.string(),heading:z.string(),intro:z.string()}),description:"SEO-readable introduction with semantic heading."},
    CorporateCarousel:{props:z.object({label:z.string(),title:z.string(),slides:z.array(slideSchema)}),description:"Accessible manual brand proof carousel."},
    CorporateBrief:{props:z.object({segment:corporateSegmentSchema,eyebrow:z.string(),subheadline:z.string(),question:z.string(),placeholder:z.string(),ctaHref:z.string()}),description:"Fixed validation and dynamic optional question lead form."},
  },
  actions:{},
});

function CorporateCarousel({slides,label,title}:{slides:CorporateContent["slides"];label:string;title:string}) {
  const [active,setActive]=useState(0);
  const total=slides.length;
  const slide=slides[active];
  const show=(delta:number)=>setActive(v=>(v+delta+total)%total);
  return <section className="cj-carousel" aria-roledescription="carousel" aria-label="Verified corporate event footage">
    <div className="cj-carousel-head"><div><p className="cj-eyebrow">{label}</p><h3>{title}</h3></div>
      <div className="cj-controls"><span aria-live="polite">{"0"+(active+1)} / {"0"+total}</span><button type="button" onClick={()=>show(-1)} aria-label="Previous event" title="Previous event"><ArrowLeft aria-hidden="true"/></button><button type="button" onClick={()=>show(1)} aria-label="Next event" title="Next event"><ArrowRight aria-hidden="true"/></button></div>
    </div>
    <figure className="cj-stage" key={slide.src} aria-label={slide.label}>
      <div className="cj-stage-media">
        {slide.kind==="video"
          ? <video controls preload="none" poster={slide.poster} playsInline aria-label={slide.alt}><source src={slide.src} type="video/mp4"/>Your browser does not support this video.</video>
          : <Image fill src={slide.src} alt={slide.alt} sizes="(max-width: 760px) 100vw, 72vw" unoptimized/>}
      </div>
      <figcaption><span>{slide.label}</span><p>{slide.caption}</p></figcaption>
    </figure>
    <div className="cj-pagination" role="group" aria-label="Choose corporate event">
      {slides.map((item,index)=><button key={item.src} type="button" onClick={()=>setActive(index)} aria-pressed={active===index} aria-label={"Show "+item.label} className={active===index?"is-active":""}><span>{String(index+1).padStart(2,"0")}</span>{item.label}</button>)}
    </div>
  </section>;
}

const {registry}=defineRegistry(catalog,{
  components:{
    CorporateLayout:({children})=><section className="cj-experience" aria-label="Corporate event experience">{children}</section>,
    CorporateHeading:({props})=><div className="cj-intro"><p className="cj-eyebrow">{props.eyebrow}</p><h2>{props.heading}</h2><p>{props.intro}</p></div>,
    CorporateCarousel:({props})=><CorporateCarousel slides={props.slides} label={props.label} title={props.title}/>,
    CorporateBrief:({props})=><section className="cj-brief" aria-label="Corporate event inquiry"><div className="cj-brief-copy"><p className="cj-eyebrow">{props.eyebrow}</p><h3>Make the next move clear.</h3><p>{props.subheadline}</p><p className="cj-brief-note">The suggested question adapts to the event context. The contact details, consent and booking validation never change.</p></div>
      <div className="cj-form-wrap"><AvailabilityForm initialEventType="Corporate event" presentation="continuous" intelligentPrompt={{question:props.question,placeholder:props.placeholder,segment:props.segment}}/><p className="cj-privacy-note">A request is not a hold, quote or confirmed booking. <a href="/privacy">How we use inquiry data</a></p></div></section>,
  },
});

export function CorporateDecisionExperience({content=defaultCorporateContent}:{content?:CorporateContent}) {
  const [segment,setSegment]=useState<CorporateSegment>("general");
  useEffect(()=>{
    const controller=new AbortController();
    const query=new URLSearchParams(window.location.search);
    const context={
      utmSource:query.get("utm_source")??"",
      utmCampaign:query.get("utm_campaign")??"",
      referrer:document.referrer,
      intent:query.get("event")??"",
    };
    // Immediate deterministic state keeps useful content visible without network access.
    setSegment(deterministicSegment(context));
    fetch("/api/corporate-decision",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(context),signal:controller.signal})
      .then(async r=>r.ok?(await r.json()) as {segment?:string}:null)
      .then(data=>{const parsed=corporateSegmentSchema.safeParse(data?.segment);if(!controller.signal.aborted && parsed.success)setSegment(parsed.data);})
      .catch(()=>{});
    return ()=>controller.abort();
  },[]);
  const spec=useMemo(()=>buildCorporateSpec(content,segment) as Spec,[content,segment]);
  return <NextAppProvider registry={registry}><PageRenderer spec={spec}/></NextAppProvider>;
}
