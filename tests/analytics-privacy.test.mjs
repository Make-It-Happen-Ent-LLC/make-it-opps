import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { djYsPages } from '../lib/djys-pages.ts';
import { beforeSendAnalyticsEvent, isPublicAnalyticsPath, privateAnalyticsPrefixes } from '../lib/analytics-paths.ts';

const read = (path) => readFileSync(path, 'utf8');

test('private routes and proposal capability paths are never public analytics paths', () => {
  const privateRoutes = ['/proposal', '/proposal/9f8e7d6c5b4a', '/admin', '/admin/leads', '/portal', '/portal/projects/42', '/account', '/sign-in', '/sign-up', '/login', '/signout', '/sign-out', '/eve', '/eve/chat', '/thank-you', '/thank-you?ref=42', '/api/analytics', '/callback'];
  for (const route of privateRoutes) assert.equal(isPublicAnalyticsPath(route), false, route);
  for (const prefix of ['/proposal', '/admin', '/portal', '/account', '/sign-in', '/sign-up', '/login', '/signout', '/eve', '/thank-you']) {
    assert.ok(privateAnalyticsPrefixes.includes(prefix), `private prefix missing: ${prefix}`);
  }
  assert.equal(isPublicAnalyticsPath(''), false);
});

test('public routes pass the analytics path filter', () => {
  const publicRoutes = ['/', '/weddings', '/corporate-events', '/sports', '/live', '/live-music', '/private-events', '/make-it-happen', '/about', '/music', '/press', '/booking', '/booking?event=private', '/contact', '/privacy', '/blog', '/blog/field-notes', '/proposal-ideas'];
  for (const route of publicRoutes) assert.equal(isPublicAnalyticsPath(route), true, route);
});

test('beforeSend drops private pageviews and custom events, including capability tokens', () => {
  assert.equal(beforeSendAnalyticsEvent({ type: 'pageview', url: 'https://djysofficial.com/proposal/9f8e7d6c5b4a?token=secret' }), null);
  assert.equal(beforeSendAnalyticsEvent({ type: 'event', url: 'https://djysofficial.com/proposal/9f8e7d6c5b4a' }), null);
  for (const route of ['/admin/leads', '/portal', '/portal/projects/42', '/account', '/sign-in', '/sign-up', '/login', '/signout', '/eve', '/thank-you?ref=12']) {
    assert.equal(beforeSendAnalyticsEvent({ type: 'pageview', url: `https://djysofficial.com${route}` }), null, route);
  }
  assert.equal(beforeSendAnalyticsEvent({ type: 'pageview', url: '' }), null);
});

test('beforeSend keeps public events and never forwards query strings or fragments', () => {
  assert.deepEqual(beforeSendAnalyticsEvent({ type: 'pageview', url: 'https://djysofficial.com/booking?event=wedding&email=guest%40example.com#top' }), { type: 'pageview', url: 'https://djysofficial.com/booking' });
  assert.deepEqual(beforeSendAnalyticsEvent({ type: 'event', url: 'https://djysofficial.com/weddings?utm_source=email' }), { type: 'event', url: 'https://djysofficial.com/weddings' });
  assert.deepEqual(beforeSendAnalyticsEvent({ type: 'pageview', url: '/' }), { type: 'pageview', url: '/' });
});

test('root layout renders the filtered SiteAnalytics wrapper instead of bare Analytics', () => {
  const layout = read('app/layout.tsx');
  const wrapper = read('app/components/SiteAnalytics.tsx');
  const events = read('app/components/ConversionEvents.tsx');
  assert.doesNotMatch(layout, /@vercel\/analytics/);
  assert.doesNotMatch(layout, /<Analytics\b/);
  assert.match(layout, /<SiteAnalytics \/>/);
  assert.match(wrapper, /'use client'/);
  assert.match(wrapper, /from '@vercel\/analytics\/react'/);
  assert.match(wrapper, /<Analytics beforeSend=\{beforeSendAnalyticsEvent\} \/>/);
  assert.match(events, /from '@\/lib\/analytics-paths'/);
  assert.match(events, /if \(!isPublicAnalyticsPath\(location\.pathname\)\) return;/);
  const pkg = JSON.parse(read('package.json'));
  assert.match(pkg.dependencies['@vercel/analytics'], /^\d+\.\d+\.\d+$/, '@vercel/analytics must be pinned to an exact version');
});

test('/privacy discloses mirrored custom events and the public-route analytics filter', () => {
  const body = djYsPages.privacy.sections.find((section) => section.title === 'Site interactions and external media').body;
  assert.match(body, /event name, page path and selected room only/i);
  assert.match(body, /no names, emails, or other personal details/i);
  assert.match(body, /filtered to public routes only/i);
  assert.match(body, /private routes/i);
  assert.match(body, /query strings are never included/i);
});
