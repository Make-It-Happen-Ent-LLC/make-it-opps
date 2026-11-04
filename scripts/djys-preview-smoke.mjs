#!/usr/bin/env node
/** Non-mutating, unauthenticated smoke probe for DJ YS Vercel previews only.
 * Not a substitute for authenticated E2E, booking persistence, Retell or payment QA.
 */
import { pathToFileURL } from 'node:url';

const PREVIEW_HOST = /^dj-ys-sites-migration-[a-z0-9-]+-johnnyc\.vercel\.app$/;
const CHECKS = Object.freeze([
  { path: '/', expected: 200 },
  { path: '/booking', expected: 200 },
  { path: '/sign-in', expected: 200 },
  { path: '/api/admin/snapshot', expected: 401 },
  { path: '/api/portal/snapshot', expected: 401 },
]);

export function validatePreviewUrl(rawUrl) {
  let url;
  try { url = new URL(rawUrl); } catch { throw new TypeError('A valid DJ YS preview HTTPS URL is required'); }
  if (url.protocol !== 'https:' || !PREVIEW_HOST.test(url.hostname) || url.username || url.password ||
      url.port || url.pathname !== '/' || url.search || url.hash) {
    throw new TypeError('Refusing non-preview, non-root, or credential-bearing target');
  }
  return url.origin;
}

function isVercelProtection401(status, responseBody) {
  if (status !== 401 || typeof responseBody !== 'string') return false;
  try {
    const payload = JSON.parse(responseBody);
    return payload?.protection?.vercel_auth_enabled === true ||
      (payload?.message === 'Protected by Vercel Authentication' && payload?.protection != null);
  } catch {
    return false;
  }
}

export async function checkPreview(rawUrl, { fetchImpl = fetch, timeoutMs = 10000 } = {}) {
  const origin = validatePreviewUrl(rawUrl); // validate BEFORE any network activity
  const checks = [];
  for (const item of CHECKS) {
    try {
      const response = await fetchImpl(new URL(item.path, origin).toString(), {
        method: 'GET',
        redirect: 'manual',
        credentials: 'omit',
        cache: 'no-store',
        headers: { accept: 'text/html,application/json' },
        signal: AbortSignal.timeout(timeoutMs),
      });
      const redirectLocation = response.headers?.get('location') ?? '';
      const isVercelRedirect = response.status >= 300 && response.status < 400 &&
        /^https:\/\/(?:www\.)?vercel\.com\/(?:login|sso-api)(?:[/?#]|$)/i.test(redirectLocation);
      // Vercel can protect a preview with JSON 401 responses as well as SSO redirects.
      // Inspect only the boolean marker; never return or log the response body.
      const responseBody = response.status === 401 ? await response.text() : '';
      const isVercelJson401 = isVercelProtection401(response.status, responseBody);
      const isVercelProtection = isVercelRedirect || isVercelJson401;
      const passed = response.status === item.expected && !isVercelProtection;
      checks.push({
        path: item.path,
        expected: item.expected,
        actual: response.status,
        passed,
        reason: isVercelProtection ? 'vercel_protection' :
          passed ? 'ok' : 'unexpected_status',
      });
    } catch {
      checks.push({ path: item.path, expected: item.expected, actual: null, passed: false, reason: 'network_error' });
    }
  }
  return {
    target: origin,
    scope: 'anonymous-read-only',
    passed: checks.every((check) => check.passed),
    checks,
    limitations: [
      'This checks only anonymous preview route status; no owner/portal authentication.',
      'A Vercel SSO redirect or Vercel Authentication JSON 401 means application routes were not reached.',
      'Does not assert inquiry persistence, Retell/Eve inference, Stripe, contracts or data migration.',
    ],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await checkPreview(process.env.DJYS_PREVIEW_URL ?? '');
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    if (!result.passed) process.exitCode = 1;
  } catch (error) {
    process.stderr.write(error.message + '\n');
    process.exitCode = 1;
  }
}
