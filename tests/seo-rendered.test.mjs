import assert from 'node:assert/strict';
import test from 'node:test';

const { default: worker } = await import('../dist/server/index.js');
const base = 'https://dj-ys-official.mplsjohnnycage.chatgpt.site';
async function get(path) {
  const response = await worker.fetch(new Request(`http://localhost${path}`, {headers:{accept:'text/html'}}), { ASSETS: {fetch: async () => new Response('Not found', {status:404})} }, {waitUntil(){},passThroughOnException(){}});
  return { status: response.status, html: await response.text() };
}

test('rendered service metadata and schema match each public buyer route', async () => {
  for (const [path, title, provider] of [
    ['/weddings', 'Minneapolis Wedding DJ', 'make-it-happen'],
    ['/corporate-events', 'Minneapolis Corporate Event DJ', 'make-it-happen'],
    ['/sports', 'Sports + Arena DJ in Minnesota', 'dj-ys'],
    ['/live', 'Live DJ + Nightlife Booking', 'dj-ys'],
  ]) {
    const {status,html} = await get(path);
    assert.equal(status,200,path);
    assert(html.includes(title),path);
    assert(html.includes(`href="${base}${path}"`),path);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(match => JSON.parse(match[1]));
    const service = schemas.find(item => item['@type'] === 'Service');
    assert.equal(service.provider['@id'], `${base}/#${provider}`,path);
    assert(schemas.some(item => item['@graph']?.some(entity => entity['@type']==='Organization')),path);
  }
});
test('booking alias keeps its working form and canonical contact URL', async () => {
  const {status,html} = await get('/booking?event=corporate');
  assert.equal(status,200);
  assert(html.includes(`href="${base}/contact"`));
  assert.match(html, /Corporate event/);
  assert.match(html, /<form/);
});
test('crawler endpoints list canonical public URLs without false freshness', async () => {
  const sitemap = await get('/sitemap.xml');
  assert.equal(sitemap.status,200);
  assert.match(sitemap.html, /<loc>https:.*\/weddings<\/loc>/);
  assert.doesNotMatch(sitemap.html, /<lastmod>|\/booking<|\/admin<|\/portal</);
  const robots = await get('/robots.txt');
  assert.equal(robots.status,200);
  assert.match(robots.html, /Disallow: \/admin/);
  assert.match(robots.html, /Sitemap: https:.*\/sitemap.xml/);
});
test('restricted access remains non-indexable and corporate selection is carried into the form', async () => {
  const denied = await get('/unauthorized');
  assert.equal(denied.status,200);
  assert.match(denied.html, /<meta(?=[^>]*name="robots")(?=[^>]*content="[^"]*noindex)[^>]*>/);
  const booking = await get('/booking?event=corporate');
  assert.match(booking.html, /<input(?=[^>]*value="Corporate event")(?=[^>]*checked)[^>]*>/);
});
