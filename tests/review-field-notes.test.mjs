import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { editorialCategories, articleHref, editorialArchiveHref } from '../lib/djys-editorial.ts';
import { reviewFieldNoteSlugs, reviewFieldNote, withReviewFieldNotes } from '../lib/review-field-notes.ts';
import { careerSources, documentedCareer } from '../lib/djys-about-sources.ts';

const text = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const bySlugs = (category) => reviewFieldNoteSlugs(category, true);
test('protected catalog provides one practical, sourced article in each event track', ()=>{
  const slugs = bySlugs();
  assert.equal(slugs.length, 4);
  assert.equal(new Set(slugs).size, 4);
  for (const category of editorialCategories) {
    const [slug, ...rest] = bySlugs(category);
    assert.ok(slug); assert.deepEqual(rest, []);
    const article = reviewFieldNote(slug, true);
    assert.ok(article);
    assert.equal(article.draft, true);
    assert.equal(article.publishedAt, null);
    assert.equal(article.category, category);
    assert.ok(article.sections.length >= 3);
    assert.ok(article.takeaway.length >= 3);
    assert.ok(article.sources.length >= 1);
    assert.ok(article.sources.every(source=>source.href.startsWith('/') || source.href.startsWith('https://')));
    assert.equal(articleHref(slug), '/blog/' + slug);
    assert.equal(editorialArchiveHref(category), '/blog?category=' + category);
    assert.equal(withReviewFieldNotes([], category, 3, true)[0].slug, slug);
  }
});
test('any private preview may show drafts, while public rendering excludes them',()=>{
  const [slug] = bySlugs();
  const old = process.env;
  try {
    for (const [env,flag,visible] of [['production','false',false],['preview','false',true],['development','true',true],['','',false]]) {
      process.env = {...old, VERCEL_ENV:env, DJYS_PRIVATE_PREVIEW:flag, VERCEL_GIT_COMMIT_REF:'another-branch'};
      assert.equal(reviewFieldNoteSlugs().includes(slug), visible);
      assert.equal(Boolean(reviewFieldNote(slug)), visible);
      assert.equal(withReviewFieldNotes([]).length, visible ? 4 : 0);
    }
  } finally { process.env = old; }
  assert.equal(reviewFieldNote('missing-slug', true), undefined);
});
test('published entries win and a collision in another vertical cannot leak a stale draft', ()=>{
  const [slug] = bySlugs('weddings');
  const existing={slug,title:'Owner content',excerpt:'Owner summary',category:'corporate',publishedAt:'2026-02-02'};
  const merged=withReviewFieldNotes([existing],undefined,100,true);
  assert.deepEqual(merged.filter(post=>post.slug===slug),[existing]);
  assert.ok(!withReviewFieldNotes([], 'weddings', 3, true, [slug]).length);
  assert.match(text('lib/field-notes-display.ts'),/publishedBlog\(slug\)/);
});
test('owner detail is read before review, and review CTA points to the actual category calendar',()=>{
  const route = text('app/blog/[slug]/page.tsx');
  assert.ok(route.indexOf('await publishedBlog(slug)') < route.indexOf('const draft = reviewFieldNote(slug)'));
  for (const routePath of ['/weddings','/corporate-events','/sports','/live']) assert.ok(route.includes(routePath + '#booking-dates'));
  assert.ok(route.includes('/booking?event=wedding'));
  assert.ok(route.includes('/booking?event=corporate'));
  assert.ok(route.includes('/booking?event=sports'));
  assert.ok(route.includes('/booking?event=nightlife'));
  assert.match(route,/article.kind === 'draft' \? \{ index: false, follow: false \}/);
});
test('About links official Frost evidence and does not date the photographed events',()=>{
  assert.match(careerSources.frostTeam,/thepwhl\.com\/en\/teams\/minnesota-frost/);
  assert.equal(documentedCareer.find(x=>x.date==='2026-01-21').sources.length,2);
  const identity = text('app/components/IdentityPages.tsx');
  assert.match(identity,/Posted October 18, 2012/);
  assert.match(identity,/Posted November 8, 2012/);
  assert.match(identity,/while on tour with him/);
  assert.match(identity,/source\.href/);
  assert.doesNotMatch(identity,/first tour DJ|first DJ|<video|reel-17/i);
  assert.match(text('app/components/IdentityPages.module.css'),/prefers-reduced-motion:no-preference/);
});
test('company leads with the original logo and home-to-blog navigation is present',()=>{
  const identity = text('app/components/IdentityPages.tsx');
  const company = identity.slice(identity.indexOf('export function MakeItHappenCompany'));
  assert.match(company,/src="\/media\/mih-demo-logo.png"/);
  assert.doesNotMatch(company,/turntables\.jpg/);
  assert.match(text('app/components/SiteFooter.tsx'),/href="\/blog">Field Notes/);
});
