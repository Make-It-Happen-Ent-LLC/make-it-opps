import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alternativeAuthCallback } from '../lib/alternative-auth.ts';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('alternative methods retain only a safe same-origin application return path', () => {
  assert.equal(alternativeAuthCallback('/admin?tab=leads'), '/admin?tab=leads');
  for (const unsafe of ['/', '//evil.test', 'https://evil.test', '/\\evil.test', '/sign-up', '/sign-in?redirect_url=/admin', '/verify-email']) {
    assert.equal(alternativeAuthCallback(unsafe), '/account');
  }
});

test('the branded sign-in form offers independent Google and magic-link paths without weakening RBAC', () => {
  const form = read('../app/components/auth/SignInForm.tsx');
  const actions = read('../app/sign-in/actions.ts');
  assert.match(form, /authClient\.signIn\.social\(/);
  assert.match(form, /provider:\s*"google"/);
  assert.match(form, /Continue with Google/);
  assert.match(form, /Send sign-in link/);
  assert.match(form, /action=\{magicLinkAction\}/);
  assert.match(actions, /getNeonAuth\(\)\.signIn\.magicLink\(/);
  assert.match(actions, /alternativeAuthCallback/);
  assert.match(actions, /If an eligible account exists/);
  assert.match(read('../app/chatgpt-auth.ts'), /verifiedNeonIdentity/);
  assert.match(read('../lib/admin-auth.ts'), /isBootstrapOwner/);
});

test('preview resolves only its own paired provider-managed credentials and never falls back to production', async () => {
  const { resolveNeonRuntimeEnv } = await import('../lib/neon-runtime-env.ts');
  const common = { DATABASE_URL: 'production-db', NEON_AUTH_BASE_URL: 'production-auth' };
  assert.deepEqual(resolveNeonRuntimeEnv({ ...common, VERCEL_ENV: 'preview', DJYS_PREVIEW_DATABASE_URL: 'preview-db', DJYS_PREVIEW_NEON_AUTH_BASE_URL: 'preview-auth' }), { databaseUrl: 'preview-db', authBaseUrl: 'preview-auth' });
  assert.deepEqual(resolveNeonRuntimeEnv({ ...common, VERCEL_ENV: 'preview', DJYS_PREVIEW_DATABASE_URL: 'preview-db' }), { databaseUrl: '', authBaseUrl: '' });
  assert.deepEqual(resolveNeonRuntimeEnv({ ...common, VERCEL_ENV: 'production', DJYS_PREVIEW_DATABASE_URL: 'preview-db' }), { databaseUrl: 'production-db', authBaseUrl: 'production-auth' });
});
