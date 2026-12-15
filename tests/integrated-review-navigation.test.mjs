import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { isDestination, legacyReviewHref, destinationRoutes } from '../lib/review-navigation.ts';
import { metadataForPage } from '../lib/public-seo.ts';

test('canonical destinations and aliases are independent of deployment and branch', () => {
  const route = readFileSync('app/[...slug]/page.tsx', 'utf8');
  assert.match(readFileSync('app/page.tsx','utf8'), /<CinemaHome\s*\/>/);
  assert.match(route, /if \(key === 'booking'\).*CompactPublicInquiry/);
  assert.doesNotMatch(route, /VERCEL_|noindex.*Destination/);
  assert.equal(Object.keys(destinationRoutes).length, 7);
  for (const [key, slug] of Object.entries(destinationRoutes)) {
    assert.ok(isDestination(key));
    assert.equal(legacyReviewHref(slug), '/' + key);
    assert.ok(route.includes('/destinations/' + slug + '/content'));
    assert.doesNotMatch(readFileSync('app/components/destinations/'+slug+'/content.tsx','utf8'), /notFound|VERCEL_/);
  }
  assert.equal(legacyReviewHref('corporate/delta'), '/corporate-events#delta');
  assert.equal(legacyReviewHref('assist'), '/rooms/assist');
  assert.equal(legacyReviewHref(''), '/#experiences');
  for (const key of ['live-music','__proto__','constructor','booking']) {
    assert.equal(isDestination(key), false);
    assert.equal(legacyReviewHref(key), null);
  }
});

test('preview robots policy is separate from canonical content', () => {
  const old = process.env;
  try {
    process.env = {...old, DJYS_PRIVATE_PREVIEW:'false'};
    for (const env of ['production','preview','development']) {
      process.env.VERCEL_ENV = env;
      for (const key of Object.keys(destinationRoutes)) {
        const meta = metadataForPage(key,{title:key,description:''});
        assert.equal(meta.alternates.canonical, '/'+key);
        assert.deepEqual(meta.robots, env==='preview' ? {index:false,follow:false} : undefined);
      }
    }
  } finally { process.env = old; }
});
