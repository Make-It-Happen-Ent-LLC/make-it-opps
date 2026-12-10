import { and, desc, eq, isNotNull, like, lt, or } from 'drizzle-orm';
import { collectEditorialPosts, isPublishedArticleSlug, type EditorialCategory, type EditorialPost } from './djys-editorial.ts';
import { getNeonDb } from '@/db/neon';
import { siteEditorDocuments as docs, siteEditorHistory as history } from '@/db/neon-schema';
import { blogDraft, homeDraft, siteEditorEnabled, validSitePayload, type SiteEditorMutation } from './site-editor-contract';

export class SiteEditorError extends Error {
 constructor(public status:number,message:string){super(message);}
}
const json=(x:string|null|undefined):unknown=>{ try { return x?JSON.parse(x):null; } catch { return null; } };
export async function readDraft(key:string){
 const [record]=await getNeonDb().select().from(docs).where(eq(docs.key,key));
 return {key,version:record?.version??0,draft:json(record?.draftJson),published:record?.publishedJson!=null};
}
export async function applySiteEdit(m:SiteEditorMutation, subject:string){
 return await getNeonDb().transaction(async tx=>{
  const [old]=await tx.select().from(docs).where(eq(docs.key,m.key)).for('update');
  if ((old?.version??0)!==m.expectedVersion) throw new SiteEditorError(409,'This page changed. Reload before saving.');
  const now=new Date().toISOString();
  let draft=old?.draftJson ?? '', live=old?.publishedJson??null, publishedAt=old?.publishedAt??null;
  if (m.action==='save'){
   const valid=validSitePayload(m.key,m.payload);
   if (!valid.success) throw new SiteEditorError(400,'Check the required text and length limits.');
   draft=JSON.stringify(valid.data);
  } else if (m.action==='publish'){
   if (!old||!validSitePayload(m.key,json(draft)).success) throw new SiteEditorError(400,'Save a valid draft before publishing.');
   live=draft; publishedAt=now;
  } else {
   if (!old?.publishedJson) throw new SiteEditorError(409,'Nothing is published for this page.');
   live=null; publishedAt=null;
  }
  const next={key:m.key,version:m.expectedVersion+1,draftJson:draft,publishedJson:live,publishedAt,updatedAt:now};
  if (old) {
   const result=await tx.update(docs).set(next).where(and(eq(docs.key,m.key),eq(docs.version,m.expectedVersion))).returning({key:docs.key});
   if (result.length!==1) throw new SiteEditorError(409,'This page changed. Reload before saving.');
  } else {
   const result=await tx.insert(docs).values(next).onConflictDoNothing().returning({key:docs.key});
   if (result.length!==1) throw new SiteEditorError(409,'This page changed. Reload before saving.');
  }
  await tx.insert(history).values({key:m.key,version:next.version,action:m.action,actorSubject:subject,draftJson:draft,publishedJson:live});
  return {key:m.key,version:next.version,draft:json(draft),published:live!==null};
 });
}
export async function publishedHome(){
 if (!siteEditorEnabled()) return undefined;
 try{const [r]=await getNeonDb().select({live:docs.publishedJson}).from(docs).where(eq(docs.key,'home'));
 const valid=homeDraft.safeParse(json(r?.live));return valid.success?valid.data:undefined;}catch{return undefined;}
}
type PublishRecord = { key: string; live: string | null; publishedAt: string | null };
function toEditorialPost(row: PublishRecord): EditorialPost | undefined {
 const slug = row.key.slice(5);
 const valid = blogDraft.safeParse(json(row.live));
 if (!valid.success || !isPublishedArticleSlug(slug)) return undefined;
 return { slug, title: valid.data.title, excerpt: valid.data.excerpt, publishedAt: row.publishedAt, category: valid.data.category };
}
export async function publishedBlogs(category?: EditorialCategory, limit = 100): Promise<EditorialPost[]> {
 if (!siteEditorEnabled()) return [];
 try {
  const db = getNeonDb();
  return await collectEditorialPosts(async (cursor,batch) => db
   .select({key: docs.key, live: docs.publishedJson, publishedAt: docs.publishedAt}).from(docs)
   .where(and(
    // Query only public versions. Filter malformed JSON in the adapter, not the database.
    like(docs.key, 'blog/%'),
    isNotNull(docs.publishedJson),
    category ? isNotNull(docs.publishedAt) : undefined,
    cursor ? or(lt(docs.publishedAt, cursor.publishedAt), and(eq(docs.publishedAt, cursor.publishedAt), lt(docs.key, cursor.key))) : undefined,
   )).orderBy(desc(docs.publishedAt), desc(docs.key)).limit(batch),
   toEditorialPost, category, limit);
 } catch { return []; }
}
export async function publishedBlog(slug:string){
 if (!siteEditorEnabled()||!isPublishedArticleSlug(slug)) return undefined;
 try {const [r]=await getNeonDb().select({live:docs.publishedJson,publishedAt:docs.publishedAt}).from(docs).where(eq(docs.key,'blog/'+slug));
 const valid=blogDraft.safeParse(json(r?.live));return valid.success?{...valid.data,publishedAt:r?.publishedAt??null}:undefined;}catch{return undefined;}
}

