import test from 'node:test';
import assert from 'node:assert/strict';
import { metadataForPage, canonicalPath, publicIdentityGraph, serviceGraph, serializeJsonLd, publicSiteUrl, canonicalPublicPaths } from '../lib/public-seo.ts';

test('service metadata distinguishes MIH from DJ YS and matches sharing metadata', () => {
  for (const key of ['weddings', 'corporate-events']) {
    const meta = metadataForPage(key, { title: 'Fallback', description: 'Fallback' });
    assert.match(meta.title.absolute, /Minneapolis/);
    assert.match(meta.title.absolute, /Make It Happen/);
    assert.equal(meta.openGraph.title, meta.title.absolute);
    assert.equal(meta.twitter.description, meta.description);
    assert.equal(meta.alternates.canonical, `/${key}`);
  }
  assert.match(metadataForPage('sports', {title:'Sports',description:'Sports'}).title.absolute, /DJ YS/);
});
test('the contact alias resolves to the public booking page without a redirect', () => {
  assert.equal(canonicalPath('contact'), '/booking');
  assert.equal(canonicalPath('live-music'), '/live-music');
  assert(canonicalPublicPaths.includes('/booking'));
  assert(!canonicalPublicPaths.includes('/contact'));
  assert(!canonicalPublicPaths.some(path => /^\/(admin|portal|proposal|api|unauthorized)/.test(path)));
});
test('Make It Happen’s company experience has its own canonical URL', () => {
  const companyPath = '/make-it-happen';
  assert(canonicalPublicPaths.includes(companyPath));
  assert.equal(metadataForPage('make-it-happen', { title: 'Company', description: 'Company' }).alternates.canonical, companyPath);
  const company = publicIdentityGraph()['@graph'].find(item => item['@id'] === `${publicSiteUrl()}/#make-it-happen`);
  assert.equal(company?.url, `${publicSiteUrl()}${companyPath}`);
});
test('identity and service graphs use stable IDs with no fabricated local claims', () => {
  const graph = publicIdentityGraph()['@graph'];
  assert.deepEqual(graph.map(item => item['@type']), ['Person', 'EntertainmentBusiness']);
  const service = serviceGraph('weddings');
  assert.equal(service.provider['@id'], `${publicSiteUrl()}/#make-it-happen`);
  assert.equal(service['@type'], 'Service');
  assert.equal(serviceGraph('contact'), null);
  assert(!JSON.stringify(graph).match(/aggregateRating|PostalAddress|LocalBusiness|priceRange/));
  assert(!JSON.stringify(service).match(/aggregateRating|offers|price/));
});
test('private-page metadata cannot gain indexable schema and JSON-LD escapes scripts', () => {
  assert.deepEqual(metadataForPage('hidden', {title:'Private',description:'Private',noindex:true}).robots, {index:false,follow:false});
  assert.equal(serializeJsonLd({name:'</script>'}), '{"name":"\\u003c/script>"}');
});

test('restricted surfaces retain noindex and identity markup stays off the root layout', async () => {
  const {readFileSync} = await import('node:fs');
  for (const path of ['app/admin/page.tsx','app/admin/[view]/page.tsx','app/portal/page.tsx','app/proposal/[token]/page.tsx','app/unauthorized/page.tsx']) {
    assert.match(readFileSync(path,'utf8'), /index: false/);
  }
  assert.doesNotMatch(readFileSync('app/layout.tsx','utf8'), /application\/ld\+json/);
});

test('social media descriptions identify the actual page and preview pages are not indexable', () => {
  const fallback={title:'Fallback',description:'Fallback'};
  const sports=metadataForPage('sports',fallback);
  const corporate=metadataForPage('corporate-events',fallback);
  assert.notEqual(sports.openGraph.images[0].alt,corporate.openGraph.images[0].alt);
  assert.match(sports.openGraph.images[0].alt,/sports|arena/i);
  assert.match(corporate.openGraph.images[0].alt,/corporate/i);
  const old=process.env.DJYS_PRIVATE_PREVIEW;
  try {
    process.env.DJYS_PRIVATE_PREVIEW='true';
    assert.deepEqual(metadataForPage('sports',fallback).robots,{index:false,follow:false});
  } finally {
    if(old===undefined) delete process.env.DJYS_PRIVATE_PREVIEW;
    else process.env.DJYS_PRIVATE_PREVIEW=old;
  }
});

test('each highlight has a dedicated watch-page canonical, exact source and measured duration', async () => {
  const { highlights, highlightMetadata, highlightVideoGraph, publishedHighlightPaths } = await import('../lib/performance-highlights.ts');
  for (const [key, duration] of [['arena-promo',27.633333],['tcl-activation',13.1]]) {
    const clip=highlights[key];
    assert.equal(clip.durationSeconds,duration);
    const meta=highlightMetadata(clip, {});
    assert.equal(meta.alternates.canonical, '/media/'+key);
    assert.equal(meta.openGraph.images[0].url,clip.poster);
    assert.deepEqual(meta.robots,{index:false,follow:false});
    assert.equal(highlightVideoGraph(clip,{}),null);
    const env={ [clip.publicationEnv]:'2025-12-04T18:00:00Z' };
    const graph=highlightVideoGraph(clip,env);
    assert.equal(graph['@type'],'VideoObject');
    assert.equal(graph.contentUrl,publicSiteUrl()+clip.src);
    assert.equal(graph.thumbnailUrl,publicSiteUrl()+clip.poster);
    assert.equal(graph.uploadDate,'2025-12-04T18:00:00Z');
    assert(publishedHighlightPaths(env).includes('/media/'+key));
    assert.equal(highlightVideoGraph(clip,{[clip.publicationEnv]:'not a date'}),null);
    assert.equal(highlightVideoGraph(clip,{[clip.publicationEnv]:'2099-01-01T00:00:00Z'}),null);
    assert.equal(highlightVideoGraph(clip,{...env,VERCEL_ENV:'preview'}),null);
  }
  assert.notEqual(highlights['arena-promo'].poster,highlights['tcl-activation'].poster);
});

test('Vercel canonical fallback is the verified production alias, never a preview hostname', () => {
  assert.equal(publicSiteUrl({VERCEL:'1',VERCEL_ENV:'preview',VERCEL_URL:'random-preview.vercel.app'}),'https://dj-ys-sites-migration.vercel.app');
  assert.equal(publicSiteUrl({VERCEL:'1',PUBLIC_SITE_URL:'https://example.com/'}),'https://example.com');
});

test('video sitemap contains exactly the confirmed film and its crawlable media URLs', async () => {
  const {highlights,highlightSitemapEntries}=await import('../lib/performance-highlights.ts');
  const clip=highlights['arena-promo'];
  const env={[clip.publicationEnv]:'2025-12-04T18:00:00Z'};
  const entries=highlightSitemapEntries(env);
  assert.equal(entries.length,1);
  assert.equal(entries[0].url,publicSiteUrl()+'/media/arena-promo');
  assert.equal(entries[0].videos[0].content_loc,publicSiteUrl()+clip.src);
  assert.equal(entries[0].videos[0].thumbnail_loc,publicSiteUrl()+clip.poster);
  assert.equal(entries[0].videos[0].duration,28);
  assert.deepEqual(highlightSitemapEntries({...env,DJYS_PRIVATE_PREVIEW:'true'}),[]);
});
