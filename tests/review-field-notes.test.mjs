import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { editorialCategories, articleHref, editorialArchiveHref } from '../lib/djys-editorial.ts';
import { reviewFieldNoteSlugs, reviewFieldNote, withReviewFieldNotes } from '../lib/review-field-notes.ts';
import { careerSources, documentedCareer } from '../lib/djys-about-sources.ts';
import { reviewBranch } from '../lib/review-navigation.ts';

const text = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const bySlugs = (category) => reviewFieldNoteSlugs(category, 'preview', reviewBranch);
test('protected catalog provides one practical, sourced article in each event track', ()=>{
  const slugs = bySlugs();
  assert.equal(slugs.length, 4);
  assert.equal(new Set(slugs).size, 4);
  for (const category of editorialCategories) {
    const [slug, ...rest] = bySlugs(category);
    assert.ok(slug); assert.deepEqual(rest, []);
    const article = reviewFieldNote(slug, 'preview', reviewBranch);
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
    assert.equal(withReviewFieldNotes([], category, 3, 'preview', reviewBranch)[0].slug, slug);
  }
});
test('catalog cannot appear in production, another branch, or a missing Vercel context',()=>{
  const [slug] = bySlugs();
  for (const [env,branch] of [['production',reviewBranch],['preview','main'],['development',reviewBranch],['','']]) {
    assert.deepEqual(reviewFieldNoteSlugs(undefined, env, branch), []);
    assert.equal(reviewFieldNote(slug, env, branch),undefined);
    assert.deepEqual(withReviewFieldNotes([],undefined,100,env,branch), []);
  }
  assert.equal(reviewFieldNote('missing-slug', 'preview', reviewBranch), undefined);
});
test('published entries win and a collision in another vertical cannot leak a stale draft', ()=>{
  const [slug] = bySlugs('weddings');
  const existing={slug,title:'Owner content',excerpt:'Owner summary',category:'corporate',publishedAt:'2026-02-02'};
  const merged=withReviewFieldNotes([existing],undefined,100,'preview',reviewBranch);
  assert.deepEqual(merged.filter(post=>post.slug===slug),[existing]);
  assert.ok(!withReviewFieldNotes([], 'weddings', 3, 'preview', reviewBranch, [slug]).length);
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

