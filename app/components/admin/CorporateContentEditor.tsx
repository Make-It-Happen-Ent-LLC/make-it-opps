"use client";

import { useEffect, useState } from "react";
import { defaultCorporateContent, type CorporateContent, type CorporateSegment } from "@/lib/corporate-experience";

const segments:CorporateSegment[]=["general","expo","holiday","gala","brand"];

export function CorporateContentEditor(){
  const [content,setContent]=useState<CorporateContent>(defaultCorporateContent);
  const [status,setStatus]=useState<"draft"|"published">("draft");
  const [loading,setLoading]=useState(true);
  const [working,setWorking]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/admin/corporate-content",{signal:controller.signal,cache:"no-store"})
      .then(async r=>{const data=await r.json() as {content:CorporateContent;status:"draft"|"published";error?:string};if(!r.ok)throw new Error(data.error??"Content is unavailable");return data;})
      .then(data=>{if(controller.signal.aborted)return;setContent(data.content);setStatus(data.status??"draft");})
      .catch(e=>{if(!controller.signal.aborted)setError(e instanceof Error?e.message:"Cannot load site content");})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[]);
  const setField=(key:"eyebrow"|"headline"|"intro"|"carouselLabel"|"carouselTitle",value:string)=>setContent(v=>({...v,[key]:value}));
  const updateSlide=(index:number,key:"src"|"poster"|"alt"|"label"|"caption",value:string)=>setContent(v=>({...v,slides:v.slides.map((s,i)=>i===index?{...s,[key]:value}:s)}));
  const updateVariant=(segment:CorporateSegment,key:"eyebrow"|"subheadline"|"question"|"placeholder",value:string)=>setContent(v=>({...v,variants:{...v.variants,[segment]:{...v.variants[segment],[key]:value}}}));
  const submit=async(nextStatus:"draft"|"published")=>{
    setWorking(true);setMessage("");setError("");
    try {
      const response=await fetch("/api/admin/corporate-content",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify({content,status:nextStatus})});
      const result=await response.json() as {ok?:boolean;error?:string};
      if(!response.ok)throw new Error(result.error??"Unable to save changes.");
      setStatus(nextStatus);setMessage(nextStatus==="published"?"Corporate experience published.":"Draft saved. Published page is unchanged.");
    } catch (e) { setError(e instanceof Error?e.message:"Unable to save."); }
    finally {setWorking(false);}
  };
  return <section className="cj-editor" aria-labelledby="cj-editor-title">
    <header><div><p className="cj-editor-kicker">JSON RENDER NEXT / EDITABLE EXPERIENCE</p><h2 id="cj-editor-title">Corporate page editor</h2><p>Update real photographs, captions, page copy, carousel order, and all five approved decision variants. Changes require explicit publication.</p></div><a href="/corporate-events" target="_blank" rel="noopener noreferrer">View published page</a></header>
    {loading?<p role="status">Loading corporate content…</p>:<>
    {error?<p className="cj-editor-error" role="alert">{error}</p>:null}
    {message?<p className="cj-editor-success" role="status">{message}</p>:null}
    <p className="cj-editor-status">Saved status: <strong>{status}</strong></p>
    <fieldset disabled={working} className="cj-editor-fields"><legend>Editorial copy</legend>
      <label>Eyebrow<input maxLength={90} value={content.eyebrow} onChange={e=>setField("eyebrow",e.target.value)} /></label>
      <label>Headline<input maxLength={160} value={content.headline} onChange={e=>setField("headline",e.target.value)} /></label>
      <label>Introduction<textarea rows={3} maxLength={640} value={content.intro} onChange={e=>setField("intro",e.target.value)} /></label>
      <label>Carousel kicker<input maxLength={90} value={content.carouselLabel} onChange={e=>setField("carouselLabel",e.target.value)} /></label>
      <label>Carousel title<input maxLength={160} value={content.carouselTitle} onChange={e=>setField("carouselTitle",e.target.value)} /></label>
    </fieldset>
    <fieldset disabled={working} className="cj-editor-fields"><legend>Corporate image and video carousel</legend>
      {content.slides.map((slide,index)=><details key={index} open={index===0}><summary>Slide {index+1} · {slide.label}</summary>
        <label>Media URL (must be a first-party /media/ file)<input value={slide.src} onChange={e=>updateSlide(index,"src",e.target.value)}/></label>
        {slide.kind==="video"?<label>Video poster<input value={slide.poster??""} onChange={e=>updateSlide(index,"poster",e.target.value)}/></label>:null}
        <label>Accessibility description<input maxLength={220} value={slide.alt} onChange={e=>updateSlide(index,"alt",e.target.value)}/></label>
        <label>Brand / event label<input maxLength={90} value={slide.label} onChange={e=>updateSlide(index,"label",e.target.value)}/></label>
        <label>Slide caption<input maxLength={220} value={slide.caption} onChange={e=>updateSlide(index,"caption",e.target.value)}/></label>
        <a href={slide.src} target="_blank" rel="noopener noreferrer">Inspect media</a>
        <div className="cj-editor-row"><button type="button" disabled={index===0} onClick={()=>setContent(v=>{const slides=[...v.slides];[slides[index-1],slides[index]]=[slides[index],slides[index-1]];return {...v,slides};})}>Move earlier</button><button type="button" disabled={index===content.slides.length-1} onClick={()=>setContent(v=>{const slides=[...v.slides];[slides[index],slides[index+1]]=[slides[index+1],slides[index]];return {...v,slides};})}>Move later</button></div>
      </details>)}
    </fieldset>
    <fieldset disabled={working} className="cj-editor-fields"><legend>Intelligent form variants</legend>
      {segments.map(segment=><details key={segment} open={segment==="general"}><summary>{segment.toUpperCase()}</summary>
        <label>Section kicker<input maxLength={90} value={content.variants[segment].eyebrow} onChange={e=>updateVariant(segment,"eyebrow",e.target.value)} /></label>
        <label>Supporting message<textarea rows={2} maxLength={280} value={content.variants[segment].subheadline} onChange={e=>updateVariant(segment,"subheadline",e.target.value)} /></label>
        <label>Optional question<input maxLength={200} value={content.variants[segment].question} onChange={e=>updateVariant(segment,"question",e.target.value)} /></label>
        <label>Answer placeholder<input maxLength={180} value={content.variants[segment].placeholder} onChange={e=>updateVariant(segment,"placeholder",e.target.value)} /></label>
      </details>)}
    </fieldset>
    <div className="cj-editor-actions"><button type="button" disabled={working} onClick={()=>void submit("draft")}>{working?"Saving…":"Save draft"}</button><button type="button" disabled={working} onClick={()=>void submit("published")}>Publish changes</button><p>Publication uses the existing Neon content_pages table and the authenticated admin role. Invalid JSON and off-site media URLs are rejected.</p></div>
    </>}
  </section>;
}
