import {requireAdminApi} from '@/lib/admin-auth';
import {applySiteEdit,readDraft,SiteEditorError} from '@/lib/neon-site-editor';
import {siteEditorEnabled,siteEditorKey,siteEditorMutation} from '@/lib/site-editor-contract';

export const dynamic='force-dynamic';
const headers={'cache-control':'private, no-store'};
const reply=(payload:unknown,status=200)=>Response.json(payload,{status,headers});
async function authOwner(){
 const auth=await requireAdminApi();
 if(auth instanceof Response)return auth;
 if(auth.role!=='owner')return reply({error:'Owner authorization required.'},403);
 if(!siteEditorEnabled())return reply({error:'Site Editor is not connected to its database.'},503);
 return auth;
}
export async function GET(request:Request){
 try {
  const owner=await authOwner();if(owner instanceof Response)return owner;
  const key=siteEditorKey.safeParse(new URL(request.url).searchParams.get('key'));
  if(!key.success)return reply({error:'Invalid page key.'},400);
  return reply(await readDraft(key.data));
 }catch{return reply({error:'Unable to load this draft.'},503);}
}
export async function POST(request:Request){
 try {
  if(request.headers.get('origin')!==new URL(request.url).origin)return reply({error:'Save from the Site Editor.'},403);
  const owner=await authOwner();if(owner instanceof Response)return owner;
  const length=Number(request.headers.get('content-length')??'0');
  if(length>32768)return reply({error:'Content is too large.'},413);
  const body=await request.text();
  if(new TextEncoder().encode(body).length>32768)return reply({error:'Content is too large.'},413);
  let parsed:unknown;
  try{parsed=JSON.parse(body)}catch{return reply({error:'Invalid edit.'},400);}
  const edit=siteEditorMutation.safeParse(parsed);
  if(!edit.success)return reply({error:'Invalid edit.'},400);
  return reply(await applySiteEdit(edit.data,owner.providerSubject));
 }catch(e){return e instanceof SiteEditorError?reply({error:e.message},e.status):reply({error:'Unable to save site content.'},503);}
}
