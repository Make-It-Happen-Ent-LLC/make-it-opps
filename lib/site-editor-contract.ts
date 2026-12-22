import { resolveNeonRuntimeEnv } from "./neon-runtime-env.ts";
import { z } from 'zod';
import { editorialCategories } from './djys-editorial.ts';

const clean = (max:number) => z.string().trim().min(1).max(max);
const slug = z.string().min(3).max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const siteEditorKey = z.string().refine(key=>key==='home' || (key.startsWith('blog/') && slug.safeParse(key.slice(5)).success));
export const homeDraft = z.object({ tagline:clean(100), intro:clean(260) }).strict();
export const blogDraft = z.object({ title:clean(100), excerpt:clean(200), body:clean(6000), category:z.enum(editorialCategories).optional() }).strict();
const version=z.number().int().nonnegative().max(2147483646);
export const siteEditorMutation=z.discriminatedUnion('action',[
 z.object({action:z.literal('save'),key:siteEditorKey,expectedVersion:version,payload:z.unknown()}).strict(),
 z.object({action:z.enum(['publish','unpublish']),key:siteEditorKey,expectedVersion:version}).strict(),
]);
export type SiteEditorMutation=z.infer<typeof siteEditorMutation>;
export type HomeCopy=z.infer<typeof homeDraft>;
export type BlogCopy=z.infer<typeof blogDraft>;
export function validSitePayload(key:string,data:unknown) {
 return key==='home'?homeDraft.safeParse(data):blogDraft.safeParse(data);
}
export function siteEditorEnabled() {
 return process.env.DJYS_SITE_EDITOR_ENABLED==='true' && Boolean(resolveNeonRuntimeEnv().databaseUrl);
}

