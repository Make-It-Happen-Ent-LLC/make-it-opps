import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isPublicAnalyticsPath } from '../lib/analytics-paths.ts';
import {
  ANALYTICS_EVENT_NAMES,
  ANALYTICS_MAX_BODY_BYTES,
  ANALYTICS_PATH_PATTERN,
  analyticsDataJson,
  analyticsEventSchema,
} from '../lib/analytics-events.ts';
import { handleAnalyticsRequest } from '../lib/analytics-endpoint.ts';
import { ANALYTICS_RESPONSE_HEADERS } from '../lib/analytics-endpoint.ts';

const ENDPOINT = 'https://djysofficial.com/api/analytics';

function request(body, headers = {}) {
  return new Request(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function deps(overrides = {}) {
  const calls = { rateLimit: 0, persist: [], errors: [] };
  return {
    calls,
    rateLimit: async () => {
      calls.rateLimit += 1;
      return null;
    },
    persist: async (event) => {
      calls.persist.push(event);
    },
    logError: (context, error) => {
      calls.errors.push([context, String(error?.message ?? error)]);
    },
    ...overrides,
  };
}

test('schema accepts the five event names, public paths and optional room', () => {
  for (const name of ANALYTICS_EVENT_NAMES) {
    const parsed = analyticsEventSchema.safeParse({ name, path: '/', room: '' });
    assert.equal(parsed.success, true, name);
    assert.equal(analyticsDataJson(parsed.data), '{"room":null}');
  }
  assert.equal(analyticsEventSchema.safeParse({ name: 'booking_completed', path: '/booking' }).success, true);
  assert.equal(analyticsDataJson({ room: 'arena' }), '{"room":"arena"}');
  assert.equal(analyticsDataJson({}), '{"room":null}');
});

test('schema rejects malformed payloads and strips unknown/PII-shaped fields', () => {
  const invalid = [
    {},
    { name: 'signup', path: '/' },
    { name: 'page_view' },
    { name: 'page_view', path: 'weddings' },
    { name: 'page_view', path: 'https://evil.example/' },
    { name: 'page_view', path: '//evil.example' },
    { name: 'page_view', path: '/booking?email=person@example.com' },
    { name: 'page_view', path: '/' + 'a'.repeat(201) },
    { name: 'page_view', path: '/', room: 'kitchen' },
    null,
    [],
    'page_view',
  ];
  for (const payload of invalid) {
    assert.equal(analyticsEventSchema.safeParse(payload).success, false, JSON.stringify(payload));
  }
  assert.equal(ANALYTICS_PATH_PATTERN.test('/'), true);
  assert.equal(ANALYTICS_PATH_PATTERN.test('/corporate-events/weddings'), true);
  assert.equal(ANALYTICS_PATH_PATTERN.test('//double/slash'), false);

  const parsed = analyticsEventSchema.parse({
    name: 'page_view',
    path: '/weddings',
    room: 'wedding',
    email: 'person@example.com',
    phone: '5550100',
    ip: '203.0.113.9',
  });
  assert.deepEqual(parsed, { name: 'page_view', path: '/weddings', room: 'wedding' });
  assert.deepEqual(Object.keys(JSON.parse(analyticsDataJson(parsed))), ['room']);
});

test('restricted admin/portal/api paths are rejected by the guard and the endpoint', async () => {
  const restricted = [
    '/admin',
    '/admin/',
    '/admin/bookings',
    '/portal',
    '/portal/messages',
    '/api',
    '/api/analytics',
    '/proposal/token',
    '/account',
    '/eve',
    '/sign-in',
    '/sign-up',
    '/verify-email',
  ];
  for (const path of restricted) {
    assert.equal(isPublicAnalyticsPath(path), false, path);
    const d = deps();
    const res = await handleAnalyticsRequest(request({ name: 'page_view', path }), d);
    assert.equal(res.status, 400, path);
    assert.deepEqual(await res.json(), { error: 'Invalid event' });
    assert.equal(d.calls.persist.length, 0, path);
  }
  for (const path of ['/', '/weddings', '/booking', '/corporate-events', '/private-events']) {
    assert.equal(isPublicAnalyticsPath(path), true, path);
    const d = deps();
    const res = await handleAnalyticsRequest(request({ name: 'page_view', path }), d);
    assert.equal(res.status, 201, path);
  }
});

test('successful POST persists the validated record and returns 201 {ok:true}', async () => {
  const d = deps();
  const res = await handleAnalyticsRequest(
    request({ name: 'booking_completed', path: '/booking', room: 'corporate', email: 'leak@example.com' }),
    d,
  );
  assert.equal(res.status, 201);
  assert.equal(res.headers.get('cache-control'), ANALYTICS_RESPONSE_HEADERS['cache-control']);
  assert.equal(res.headers.get('access-control-allow-origin'), null);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(d.calls.rateLimit, 1);
  assert.deepEqual(d.calls.persist, [{ name: 'booking_completed', path: '/booking', room: 'corporate' }]);
  assert.deepEqual(d.calls.errors, []);
});

test('malformed, non-JSON and oversized bodies get 400/415/413 and never persist', async () => {
  for (const [body, expected] of [
    ['{not json', { error: 'Invalid event' }],
    ['', { error: 'Invalid event' }],
    [{ name: 'page_view', path: '/admin' }, { error: 'Invalid event' }],
    [{ name: 'page_view', path: '/', room: 'kitchen' }, { error: 'Invalid event' }],
  ]) {
    const d = deps();
    const res = await handleAnalyticsRequest(request(body), d);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.deepEqual(await res.json(), expected);
    assert.equal(d.calls.persist.length, 0);
  }

  for (const contentType of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data']) {
    const d = deps();
    const res = await handleAnalyticsRequest(request({ name: 'page_view', path: '/' }, { 'content-type': contentType }), d);
    assert.equal(res.status, 415, contentType);
    assert.deepEqual(await res.json(), { error: 'Expected application/json' });
    assert.equal(d.calls.persist.length, 0);
  }

  const big = deps();
  const oversized = await handleAnalyticsRequest(
    request({ name: 'page_view', path: '/', pad: 'x'.repeat(ANALYTICS_MAX_BODY_BYTES) }),
    big,
  );
  assert.equal(oversized.status, 413);
  assert.deepEqual(await oversized.json(), { error: 'Event payload too large' });
  assert.equal(big.calls.persist.length, 0);
});

test('rate-limited POST returns the limiter 429 response and does not persist', async () => {
  const d = deps({
    rateLimit: async () =>
      Response.json(
        { error: 'Too many requests. Wait a few minutes and try again.' },
        { status: 429, headers: { 'retry-after': '42', 'cache-control': 'no-store' } },
      ),
  });
  const res = await handleAnalyticsRequest(request({ name: 'page_view', path: '/' }), d);
  assert.equal(res.status, 429);
  assert.equal(res.headers.get('retry-after'), '42');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await res.json(), { error: 'Too many requests. Wait a few minutes and try again.' });
  assert.equal(d.calls.persist.length, 0);
});

test('storage-unavailable returns 202 {ok:false,recorded:false}, never 5xx, and logs server-side', async () => {
  const d = deps({
    persist: async () => {
      throw new Error('connect ECONNREFUSED');
    },
  });
  const res = await handleAnalyticsRequest(request({ name: 'page_view', path: '/' }), d);
  assert.equal(res.status, 202);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('access-control-allow-origin'), null);
  assert.deepEqual(await res.json(), { ok: false, recorded: false });
  assert.equal(d.calls.errors.length, 1);
  assert.match(d.calls.errors[0][0], /storage unavailable for page_view/);
  assert.match(d.calls.errors[0][1], /ECONNREFUSED/);
});

test('rate-limiter-unavailable returns 202 {ok:false,recorded:false} and does not persist', async () => {
  const d = deps({
    rateLimit: async () => {
      throw new Error('Public rate limiter is not configured.');
    },
  });
  const res = await handleAnalyticsRequest(request({ name: 'page_view', path: '/' }), d);
  assert.equal(res.status, 202);
  assert.deepEqual(await res.json(), { ok: false, recorded: false });
  assert.equal(d.calls.persist.length, 0);
  assert.equal(d.calls.errors.length, 1);
  assert.match(d.calls.errors[0][0], /rate limiter unavailable for page_view/);
});

test('cross-origin Origin headers are rejected; same-origin and non-browser requests are allowed', async () => {
  const evil = deps();
  const rejected = await handleAnalyticsRequest(
    request({ name: 'page_view', path: '/' }, { origin: 'https://evil.example' }),
    evil,
  );
  assert.equal(rejected.status, 403);
  assert.equal(rejected.headers.get('access-control-allow-origin'), null);
  assert.deepEqual(await rejected.json(), { error: 'Cross-origin requests are not allowed' });
  assert.equal(evil.calls.persist.length, 0);

  const same = deps();
  const allowed = await handleAnalyticsRequest(
    request({ name: 'page_view', path: '/' }, { origin: 'https://djysofficial.com' }),
    same,
  );
  assert.equal(allowed.status, 201);
  assert.equal(allowed.headers.get('access-control-allow-origin'), null);
  assert.equal(same.calls.persist.length, 1);

  const nonBrowser = deps();
  const curl = new Request(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'page_view', path: '/' }),
  });
  assert.equal((await handleAnalyticsRequest(curl, nonBrowser)).status, 201);
});

test('route wiring uses the tested handler, stores only anonymous conversion rows and has no 503 path', () => {
  const route = readFileSync(new URL('../app/api/analytics/route.ts', import.meta.url), 'utf8');
  assert.match(route, /handleAnalyticsRequest/);
  assert.match(route, /analyticsDataJson/);
  assert.match(route, /insert\(conversionEvents\)/);
  assert.doesNotMatch(route, /auditEvents/);
  assert.match(route, /name: event.name/);
  assert.match(route, /path: event.path/);
  assert.match(route, /getNeonDb/);
  assert.doesNotMatch(route, /status:\s*503/);
  assert.match(route, /enforceNeonPublicRateLimit/);

  const client = readFileSync(new URL('../app/components/ConversionEvents.tsx', import.meta.url), 'utf8');
  assert.match(client, /isPublicAnalyticsPath/);
  assert.doesNotMatch(client, /^const publicPath/m);

  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(pkg.scripts.test, /tests\/analytics-events\.test\.mjs/);
});
