import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { captureFirstTouch, resolveCampaignAttribution } from '../lib/funnel-attribution.ts';

const store = () => {
  const data = new Map();
  return {
    data,
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => { data.set(key, value); },
  };
};
const empty = { utmSource: null, utmMedium: null, utmCampaign: null, utmContent: null };

test('first-touch campaign is retained when navigating from the funnel to a queryless buyer booking page', () => {
  const storage = store();
  const first = captureFirstTouch('?utm_source=instagram&utm_medium=social&utm_campaign=fall-weddings&utm_content=hero', storage);
  assert.deepEqual(first, { utmSource: 'instagram', utmMedium: 'social', utmCampaign: 'fall-weddings', utmContent: 'hero' });
  assert.deepEqual(resolveCampaignAttribution('', storage), first, 'queryless /booking must keep first-touch campaign');
});

test('a later campaign link cannot silently overwrite the initial campaign during the same session', () => {
  const storage = store();
  captureFirstTouch('?utm_source=instagram&utm_campaign=fall-weddings', storage);
  captureFirstTouch('?utm_source=google&utm_campaign=corporate', storage);
  assert.equal(resolveCampaignAttribution('?utm_source=google', storage).utmSource, 'instagram');
  assert.equal(resolveCampaignAttribution('', storage).utmCampaign, 'fall-weddings');
});

test('untagged visits do not produce fake attribution', () => {
  const storage = store();
  assert.deepEqual(captureFirstTouch('?event=wedding', storage), empty);
  assert.equal(storage.data.size, 0);
  assert.deepEqual(resolveCampaignAttribution('', storage), empty);
});

test('overlength tracking inputs are dropped to meet the inquiry API 160-character contract', () => {
  const storage = store();
  const result = captureFirstTouch('?utm_source=' + 'a'.repeat(161) + '&utm_campaign=valid', storage);
  assert.equal(result.utmSource, null);
  assert.equal(result.utmCampaign, 'valid');
  assert.ok(Object.values(result).every(value => value === null || value.length <= 160));
});

test('blocked storage and malformed stored data fail open to valid URL tracking values', () => {
  const blocked = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('SecurityError'); } };
  assert.equal(captureFirstTouch('?utm_source=ig', blocked).utmSource, 'ig');
  assert.equal(resolveCampaignAttribution('?utm_source=ig', blocked).utmSource, 'ig');
  const storage = store();
  storage.setItem('djys-first-touch-utm-v1', '{"utmSource":"<script>","utmCampaign":{}}');
  assert.equal(resolveCampaignAttribution('?utm_source=clean', storage).utmSource, 'clean');
});

test('site-wide campaign capture and inquiry submission reuse the same attribution contract', () => {
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');
  const capture = readFileSync(new URL('../app/components/CampaignAttributionCapture.tsx', import.meta.url), 'utf8');
  const form = readFileSync(new URL('../app/components/AvailabilityForm.tsx', import.meta.url), 'utf8');
  assert.match(layout, /<CampaignAttributionCapture/);
  assert.match(capture, /captureFirstTouch/);
  assert.match(form, /resolveCampaignAttribution/);
  assert.doesNotMatch(form, /new URLSearchParams\(window\.location\.search\)\.get\('utm_source'\)/);
});
