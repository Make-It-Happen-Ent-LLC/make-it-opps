import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPreview, validatePreviewUrl } from '../scripts/djys-preview-smoke.mjs';

const preview = 'https://dj-ys-sites-migration-git-preview-abcdef-johnnyc.vercel.app';
const ok = (status, location = null, body = '') => ({
  status,
  headers: { get: (name) => name.toLowerCase() === 'location' ? location : null },
  text: async () => body,
});
const paths = ['/', '/booking', '/sign-in', '/api/admin/snapshot', '/api/portal/snapshot'];
const vercelProtectionBody = JSON.stringify({
  message: 'Protected by Vercel Authentication',
  protection: { vercel_auth_enabled: true, token: 'do-not-leak-token', callback_nonce: 'do-not-leak-nonce' },
});

test('allows only a canonical DJ YS Vercel preview HTTPS origin', () => {
  assert.equal(validatePreviewUrl(preview), preview);
  for (const invalid of [
    'https://dj-ys.com',
    'https://dj-ys-sites-migration.vercel.app',
    'https://dj-ys-sites-migration-johnnyc.vercel.app',
    'http://dj-ys-sites-migration-git-preview-abcdef-johnnyc.vercel.app',
    'https://dj-ys-sites-migration-git-preview-abcdef-johnnyc.vercel.app@evil.example',
    preview + '/api/inquiries',
    preview + '?vercel-protection-bypass=secret',
  ]) assert.throws(() => validatePreviewUrl(invalid), { name: 'TypeError' }, invalid);
});

test('uses only fixed non-mutating GET requests, manual redirects, no authentication or user data', async () => {
  const calls = [];
  const statuses = [200, 200, 200, 401, 401];
  const result = await checkPreview(preview, {
    fetchImpl: async (url, opts) => {
      calls.push({ url, opts });
      return ok(statuses[calls.length - 1]);
    },
  });
  assert.equal(result.passed, true);
  assert.deepEqual(calls.map((c) => new URL(c.url).pathname), paths);
  for (const { url, opts } of calls) {
    assert.equal(new URL(url).origin, preview);
    assert.equal(opts.method, 'GET');
    assert.equal(opts.redirect, 'manual');
    assert.equal(opts.credentials, 'omit');
    assert.equal(opts.cache, 'no-store');
    assert.equal(opts.body, undefined);
    assert.equal(opts.headers.authorization, undefined);
  }
});

test('fails closed when a supposedly protected admin API returns 200', async () => {
  const result = await checkPreview(preview, {
    fetchImpl: async (url) => ok(new URL(url).pathname === '/api/admin/snapshot' ? 200 :
      new URL(url).pathname.startsWith('/api/') ? 401 : 200),
  });
  assert.equal(result.passed, false);
  assert.ok(result.checks.some((c) => c.path === '/api/admin/snapshot' && !c.passed));
});

test('does not misinterpret Vercel authentication redirect as application success', async () => {
  const result = await checkPreview(preview, {
    fetchImpl: async () => ok(307, 'https://vercel.com/login?next=preview'),
  });
  assert.equal(result.passed, false);
  assert.equal(result.checks[0].reason, 'vercel_protection');
  assert.equal(result.checks.length, paths.length);
});

test('marks Vercel-protected 401 JSON as unverified for both admin and portal APIs', async () => {
  for (const protectedPath of ['/api/admin/snapshot', '/api/portal/snapshot']) {
    const result = await checkPreview(preview, {
      fetchImpl: async (url) => {
        const path = new URL(url).pathname;
        if (path === protectedPath) return ok(401, null, vercelProtectionBody);
        return ok(path.startsWith('/api/') ? 401 : 200);
      },
    });
    const check = result.checks.find((item) => item.path === protectedPath);
    assert.equal(check.actual, 401);
    assert.equal(check.passed, false);
    assert.equal(check.reason, 'vercel_protection');
    assert.equal(result.passed, false);
  }
});

test('classifies Vercel JSON 401 on every route as protected, never as application health', async () => {
  const result = await checkPreview(preview, {
    fetchImpl: async () => ok(401, null, vercelProtectionBody),
  });
  assert.equal(result.passed, false);
  assert.equal(result.checks.length, paths.length);
  assert.ok(result.checks.every((item) => item.reason === 'vercel_protection' && !item.passed));
  const serialized = JSON.stringify(result);
  assert.equal(serialized.includes('do-not-leak-token'), false);
  assert.equal(serialized.includes('do-not-leak-nonce'), false);
  assert.equal(serialized.includes('Protected by Vercel Authentication'), false);
});

test('network errors become explicit failed checks without masking prior results', async () => {
  let count = 0;
  const result = await checkPreview(preview, {
    fetchImpl: async () => {
      count += 1;
      if (count === 2) throw new Error('connection refused');
      return ok(count <= 3 ? 200 : 401);
    },
  });
  assert.equal(result.passed, false);
  assert.equal(result.checks[1].reason, 'network_error');
  assert.equal(result.checks[1].passed, false);
  assert.equal(result.checks.length, paths.length);
});

test('refuses to send any HTTP requests to an invalid target', async () => {
  let called = false;
  await assert.rejects(checkPreview('https://dj-ys.com', {
    fetchImpl: async () => { called = true; return ok(200); },
  }), { name: 'TypeError' });
  assert.equal(called, false);
});
