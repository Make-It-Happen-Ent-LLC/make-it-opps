import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {siteEditorKey,siteEditorMutation,homeDraft,blogDraft} from '../lib/site-editor-contract.ts';
test('editable keys cannot point to admin routes or an arbitrary document',()=>{
 for(const x of ['home','blog/first-dance'])assert(siteEditorKey.safeParse(x).success);
 for(const x of ['admin','blog/../settings','blog/%2e%2e','blog/demo<script>'])assert(!siteEditorKey.safeParse(x).success);
});
test('CMS saves structured copy only; no HTML interpretation or route/image override',()=>{
 assert(homeDraft.safeParse({tagline:'Welcome',intro:'First dance'}).success);
 assert(!homeDraft.safeParse({tagline:'Welcome',intro:'First dance',ctaHref:'https://example.invalid/'}).success);
 assert(!blogDraft.safeParse({title:'Story',excerpt:'A bit',body:'a'.repeat(6001)}).success);
 assert(!siteEditorMutation.safeParse({action:'publish',key:'home',expectedVersion:2,payload:{}}).success);
});
test('server checks owner role and explicit origin; public pages select only published JSON',()=>{
 const r=readFileSync('app/api/admin/site-content/route.ts','utf8');
 const model=readFileSync('lib/neon-site-editor.ts','utf8');
 assert.match(r,/auth.role!=='owner'/);assert.match(r,/headers.get\('origin'\)/);
 assert.match(model,/getNeonDb\(\).transaction/);assert.match(model,/where\(and\(eq\(docs.key,m.key\),eq\(docs.version,m.expectedVersion\)\)\)/);
 assert.match(model,/isNotNull\(docs.publishedJson\)/);
 assert.doesNotMatch(readFileSync('app/blog/[slug]/page.tsx','utf8'),/dangerouslySetInnerHTML/);
});
test('overview does not advertise an unavailable site editor',()=>{
 const overview=readFileSync('app/admin/page.tsx','utf8');
 assert.match(overview,/user\.role === "owner" && siteEditorEnabled\(\)/);
});
