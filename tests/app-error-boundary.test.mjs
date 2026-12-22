import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(path, 'utf8');

test('App Router ships recoverable error and global-error pages', () => {
  assert.equal(existsSync('app/error.tsx'), true);
  assert.equal(existsSync('app/global-error.tsx'), true);
  const errorPage = read('app/error.tsx');
  const globalError = read('app/global-error.tsx');
  assert.match(errorPage, /['"]use client['"]/);
  assert.match(errorPage, /reset\(\)/);
  assert.match(errorPage, /SiteHeader surface="paper"/);
  assert.match(globalError, /['"]use client['"]/);
  assert.match(globalError, /<html lang="en">/);
  assert.match(globalError, /<body>/);
  assert.match(globalError, /from 'next\/link'/);
  assert.doesNotMatch(errorPage, /sentry|Sentry/);
  assert.doesNotMatch(globalError, /sentry|Sentry/);
});
