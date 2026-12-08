import test from 'node:test';
import assert from 'node:assert/strict';
import {metadataForPage, canonicalPath, publicIdentityGraph, publicPageGraph, serializeJsonLd, publicSiteUrl, canonicalPublicPaths, socialProfiles} from '../lib/public-seo.ts';

const fallback = {title:'Fallback',description:'Fallback'};
test('canonical routes are unique and carry editorial-length sharing metadata', () => {
  const titles = new Set(), descriptions = new Set();
  for (const path of canonicalPublicPaths) {
    const meta = metadataForPage(path, fallback);
    assert.equal(meta.alternates.canonical,path);
    assert.equal(meta.openGraph.url,path);
    assert.equal(meta.openGraph.title,meta.title.absolute);
    assert.equal(meta.twitter.description,meta.description);
    assert.ok(meta.title.absolute.length>=50 && meta.title.absolute.length<=60, path+' '+meta.title.absolute.length);
    assert.ok(meta.description.length>=120 && meta.description.length<=155, path+' '+meta.description.length);
    assert.equal(meta.openGraph.images[0].width,1200);
    assert.equal(meta.openGraph.images[0].height,630);
    assert.equal(meta.twitter.images[0].url,meta.openGraph.images[0].url);
    titles.add(meta.title.absolute);
    descriptions.add(meta.description);
  }
  assert.equal(titles.size,canonicalPublicPaths.length);
  assert.equal(descriptions.size,canonicalPublicPaths.length);
});
test('legacy paths and tracking are canonicalized; private paths are omitted', () => {
  assert.equal(canonicalPath('booking?event=corporate&_vercel_share=secret'),'/booking');
  assert.equal(canonicalPath('contact?event=live'),'/booking');
  assert.equal(canonicalPath('live-music'),'/live');
  assert.equal(canonicalPath('media'),'/music');
  assert.equal(canonicalPath('https://outsider.example/'),'/');
  assert.ok(!canonicalPublicPaths.some(path=>/^\/(admin|portal|proposal|api|unauthorized|contact|live-music)(\/|$)/.test(path)));
});
test('production URL parser throws away paths and queries and rejects malformed input', () => {
  const existing=process.env.PUBLIC_SITE_URL;
  try {
    process.env.PUBLIC_SITE_URL='https://dj.example.net/booking?token=private';
    assert.equal(publicSiteUrl(),'https://dj.example.net');
    process.env.PUBLIC_SITE_URL='http://name:pass@bad.example.net/booking';
    assert.equal(publicSiteUrl(),'https://dj-ys-sites-migration.vercel.app');
  } finally {
    if(existing===undefined)delete process.env.PUBLIC_SITE_URL;
    else process.env.PUBLIC_SITE_URL=existing;
  }
});
test('one linked identity, one service, one breadcrumb, no invented reviews', () => {
  const base=publicSiteUrl(), home=publicIdentityGraph()['@graph'];
  assert.deepEqual(home.map(x=>x['@type']),['WebSite','Organization','Person','EntertainmentBusiness']);
  assert.deepEqual(home.find(x=>x['@type']==='Person').sameAs,socialProfiles.map(([,url])=>url));
  for(const key of ['weddings','corporate-events','sports','live']) {
    const {'@graph':graph}=publicPageGraph(key,'Service');
    const ids=new Set(graph.map(x=>x['@id']));
    assert.equal(ids.size,graph.length);
    const service=graph.find(x=>x['@type']==='Service');
    assert.deepEqual(service.provider,[{'@id':base+'/#person'},{'@id':base+'/#org'}]);
    assert.ok(service.provider.every(x=>ids.has(x['@id'])));
    assert.equal(graph.filter(x=>x['@type']==='BreadcrumbList').length,1);
    assert.doesNotMatch(JSON.stringify(graph),/aggregateRating|PostalAddress|priceRange/);
  }
});
test('music includes the published full set and never asserts unverified archive counts', () => {
  const {'@graph':graph}=publicPageGraph('music','Music');
  const archived=graph.find(x=>x['@type']==='MusicPlaylist'), video=graph.find(x=>x['@type']==='VideoObject');
  assert.equal(archived.subjectOf['@id'],video['@id']);
  assert.match(video.embedUrl,/youtube-nocookie\.com\/embed\/BppoPMhrifA$/);
  assert.equal(video.duration,'PT31M40S');
  assert.ok(!Object.hasOwn(archived,'numTracks'));
});
test('metadata excludes protected and preview routes from indexing; JSON-LD escapes markup', () => {
  assert.deepEqual(metadataForPage('hidden',{...fallback,noindex:true}).robots,{index:false,follow:false});
  const previous=process.env.VERCEL_ENV;
  try {
    process.env.VERCEL_ENV='preview';
    assert.deepEqual(metadataForPage('/',fallback).robots,{index:false,follow:false});
  } finally {
    if(previous===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=previous;
  }
  assert.equal(serializeJsonLd({name:'</script>'}),'{"name":"\\u003c/script>"}');
});
