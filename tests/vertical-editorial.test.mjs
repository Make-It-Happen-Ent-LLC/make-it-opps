import { test } from 'node:test';
import assert from 'node:assert/strict';
import { editorialCategories, editorialEditions, isEditorialCategory, articleHref, editorialArchiveHref, pickEditorialPosts, editorialDate, collectEditorialPosts } from '../lib/djys-editorial.ts';
import { blogDraft, validSitePayload } from '../lib/site-editor-contract.ts';
const payload = { title:'A live setup', excerpt:'What the crew tests', body:'A checklist for the line check.' };
const legacy = { slug:'legacy-post', title:'Legacy', excerpt:'Legacy', publishedAt:null };
const posts = [
  { ...legacy, slug:'brand-show', category:'corporate' },
  { ...legacy, slug:'arena-cues', category:'sports' },
  { ...legacy, slug:'first-dance', category:'weddings' },
  { ...legacy, slug:'before-doors', category:'live' },
  legacy,
];

test('all four editorial categories are explicit and independently editable',()=>{
  for (const key of editorialCategories) {
    assert.ok(isEditorialCategory(key));
    assert.ok(editorialEditions[key].title);
    assert.equal(validSitePayload('blog/new-post',{...payload,category:key}).data.category,key);
  }
  assert.equal(new Set(Object.values(editorialEditions).map(e=>e.title)).size,4);
  assert.equal(blogDraft.safeParse({...payload,category:'arena'}).success,false);
  assert.equal(isEditorialCategory(['sports']),false);
});
test('legacy published entries remain valid and only appear in general archive',()=>{
  assert.equal(blogDraft.safeParse(payload).success,true);
  assert.equal(pickEditorialPosts(posts).length,5);
  assert.deepEqual(pickEditorialPosts(posts,'corporate').map(p=>p.slug),['brand-show']);
  assert.deepEqual(pickEditorialPosts(posts,'weddings').map(p=>p.slug),['first-dance']);
  assert.deepEqual(pickEditorialPosts(posts,'sports',0),[]);
  assert.deepEqual(pickEditorialPosts(posts,'live').map(p=>p.slug),['before-doors']);
});
test('published entry links reject noncanonical keys and empty lists stay empty',()=>{
  const malformed={...legacy,slug:'../admin',category:'sports'};
  assert.deepEqual(pickEditorialPosts([malformed],'sports'),[]);
  assert.equal(articleHref(malformed.slug),'/blog');
  assert.equal(articleHref('arena-cues'),'/blog/arena-cues');
  assert.equal(editorialArchiveHref('corporate'),'/blog?category=corporate');
  assert.deepEqual(pickEditorialPosts([],'live'),[]);
});
test('dates use event local time and omit invalid values',()=>{
  assert.equal(editorialDate('2026-12-10T02:00:00.000Z').label,'December 9, 2026');
  assert.equal(editorialDate('not a date'),undefined);
  assert.equal(editorialDate(null),undefined);
});

test('category reads scroll past a full page of newer unrelated posts and skip malformed rows',async()=>{
  const publishedAt='2026-12-10T00:00:00.000Z';
  const newest = Array.from({length:100},(_,index)=>({ key:`blog/newer-${index}`, publishedAt, post:posts[1] }));
  const older = [{ key:'blog/garbled', publishedAt, post:undefined },{ key:'blog/brand-show', publishedAt, post:posts[0] }];
  const cursorCalls = [];
  const found=await collectEditorialPosts(async(cursor,take)=>{
    assert.equal(take,100);
    cursorCalls.push(cursor);
    return cursor?older:newest;
  },row=>row.post,'corporate',3);
  assert.deepEqual(found.map(post=>post.slug),['brand-show']);
  assert.deepEqual(cursorCalls,[undefined,{publishedAt,key:'blog/newer-99'}]);
});
test('an empty collection or a non-advancing provider terminates safely',async()=>{
  let calls=0;
  await collectEditorialPosts(async()=>{ calls++; return []; },()=>undefined,'live',0);
  assert.equal(calls,0);
  const repeated=Array.from({length:100},()=>({key:'blog/repeated',publishedAt:'2026-12-10T00:00:00Z'}));
  assert.deepEqual(await collectEditorialPosts(async()=>{calls++;return repeated;},()=>undefined,'live',3),[]);
  assert.equal(calls,2);
});

