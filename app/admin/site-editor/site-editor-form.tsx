'use client';
import {useState} from 'react';
import { editorialCategories, editorialEditions, isEditorialCategory } from '@/lib/djys-editorial';

type Entry={key:string;version:number;draft:Record<string,string>|null;published:boolean};
const empty={title:'',excerpt:'',body:'',tagline:'',intro:'',category:''};
export function SiteEditorForm(){
 const [kind,setKind]=useState('blog');
 const [slug,setSlug]=useState('');
 const [entry,setEntry]=useState<Entry|null>(null);
 const [fields,setFields]=useState(empty);
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState('');
 const [dirty,setDirty]=useState(false);
 const [confirm,setConfirm]=useState<'publish'|'unpublish'|null>(null);
 const key=kind==='home'?'home':'blog/'+slug;
 const session=entry?.key===key;
 function hydrate(e:Entry){setEntry(e);setFields({...empty,...e.draft});setDirty(false);setConfirm(null);}
 async function request(action:'load'|'save'|'publish'|'unpublish'){
  if(busy||(!session&&action!=='load'))return;
  setBusy(true);setStatus('');
  const payload=kind==='home'?{tagline:fields.tagline,intro:fields.intro}:{title:fields.title,excerpt:fields.excerpt,body:fields.body,...(isEditorialCategory(fields.category)?{category:fields.category}:{})};
  try{
   const r=await fetch(action==='load'?'/api/admin/site-content?key='+encodeURIComponent(key):'/api/admin/site-content',
    action==='load'?{cache:'no-store'}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,key,expectedVersion:entry?.version,...(action==='save'?{payload}:{})})});
   const result=await r.json() as Entry & {error?:string};
   if(!r.ok){setStatus(result.error??'Unable to update.');return;}
   hydrate(result);
   setStatus(action==='save'?'Draft saved. Public content unchanged.':action==='publish'?'Published.':action==='unpublish'?'Unpublished. Draft kept.':'Editor loaded.');
  }catch{setStatus('No connection. Your current changes are still here.');}
  finally{setBusy(false);}
 }
 return <section aria-busy={busy}>
  <label>Content type<select disabled={busy||dirty} value={kind} onChange={e=>{setKind(e.target.value);setEntry(null);setConfirm(null);}}><option value="blog">Blog post</option><option value="home">Homepage</option></select></label>
  {kind==='blog'&&<label>Post URL name<input disabled={busy||dirty} value={slug} onChange={e=>{setSlug(e.target.value);setEntry(null);setConfirm(null);}} maxLength={64} placeholder="planning-your-first-dance"/></label>}
  <button disabled={busy||dirty||kind==='blog'&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)} onClick={()=>void request('load')}>Open editor</button>
  {session&&entry&&<>
   <p>{entry.published?'A version is published.':'Not published.'}</p>
   {(kind==='home'?[['tagline','Homepage headline',100],['intro','Short introduction',260]]:[['title','Post title',100],['excerpt','Summary',200],['body','Article text',6000]]).map(([id,label,max])=>{
    const field=id as keyof typeof empty;
    return <label key={field}>{label}<textarea disabled={busy} rows={field==='body'?10:2} maxLength={Number(max)} value={fields[field]} onChange={e=>{setFields({...fields,[field]:e.target.value});setDirty(true);setConfirm(null);}}/></label>;
   })}
   {kind==='blog'&&<label>Article section<select disabled={busy} value={fields.category} onChange={e=>{setFields({...fields,category:e.target.value});setDirty(true);setConfirm(null);}}><option value="">General archive only</option>{editorialCategories.map(cat=><option key={cat} value={cat}>{editorialEditions[cat].label}</option>)}</select></label>}
   <details><summary>Preview current edit</summary><h2>{kind==='home'?fields.tagline:fields.title}</h2><p>{kind==='home'?fields.intro:fields.excerpt}</p>{kind==='blog'&&<div className="djys-blog-text">{fields.body}</div>}</details>
   <div className="djys-editor-actions">
    <button disabled={busy} onClick={()=>void request('save')}>Save draft</button>
    {dirty&&<button disabled={busy} onClick={()=>hydrate(entry)}>Discard unsaved edits</button>}
    <button disabled={busy||dirty||entry.version===0} onClick={()=>setConfirm('publish')}>Publish…</button>
    <button disabled={busy||dirty||!entry.published} onClick={()=>setConfirm('unpublish')}>Unpublish…</button>
   </div>
   {confirm&&<div role="group" aria-label="Confirm publication change"><p>{confirm==='publish'?'Make the saved draft visible on the site?':'Hide this version from the site? Your draft is kept.'}</p><button disabled={busy} onClick={()=>void request(confirm)}>{confirm==='publish'?'Confirm publish':'Confirm unpublish'}</button><button disabled={busy} onClick={()=>setConfirm(null)}>Cancel</button></div>}
  </>}
  <p aria-live="polite">{status}</p>
 </section>;
}

