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
  assert.deepEqual(graph.map(item => item['@type']), ['Person', ['EntertainmentBusiness', 'LocalBusiness'], 'WebSite']);
  const [person, business, site] = graph;
  assert.equal(person.name, 'Jordan Townsend');
  assert.equal(site.url, `${publicSiteUrl()}/`);
  assert.equal(business.employee['@id'], person['@id']);
  const service = serviceGraph('weddings');
  assert.equal(service.provider['@id'], `${publicSiteUrl()}/#make-it-happen`);
  assert.equal(service['@type'], 'Service');
  assert.equal(service.areaServed[0].name, 'Minneapolis');
  assert.equal(serviceGraph('contact'), null);
  assert(canonicalPublicPaths.includes('/private-events'));
  assert(!JSON.stringify(graph).match(/aggregateRating|PostalAddress|priceRange/));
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

test('preview metadata is noindex regardless of branch and production can index', () => {
  const previous = { env: process.env.VERCEL_ENV, preview: process.env.DJYS_PRIVATE_PREVIEW, branch: process.env.VERCEL_GIT_COMMIT_REF };
  try {
    process.env.VERCEL_ENV = 'preview'; process.env.VERCEL_GIT_COMMIT_REF = 'any-branch'; delete process.env.DJYS_PRIVATE_PREVIEW;
    assert.deepEqual(metadataForPage('sports', { title: 'Sports', description: 'Sports' }).robots, { index: false, follow: false });
    process.env.VERCEL_ENV = 'production';
    assert.equal(metadataForPage('sports', { title: 'Sports', description: 'Sports' }).robots, undefined);
    process.env.DJYS_PRIVATE_PREVIEW = 'true';
    assert.deepEqual(metadataForPage('sports', { title: 'Sports', description: 'Sports' }).robots, { index: false, follow: false });
  } finally {
    for (const [key, value] of Object.entries({ VERCEL_ENV: previous.env, DJYS_PRIVATE_PREVIEW: previous.preview, VERCEL_GIT_COMMIT_REF: previous.branch })) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
  }
});
