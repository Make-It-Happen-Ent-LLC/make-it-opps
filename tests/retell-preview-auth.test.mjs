import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../app/retell-preview/page.tsx', import.meta.url), 'utf8');

test('Retell internal preview requires verified Clerk DJ YS staff authorization before rendering', () => {
  assert.match(page, /import\s*\{\s*requireAdminPage\s*\}\s*from\s*['"]@\/lib\/admin-auth['"]/);
  assert.match(page, /export\s+default\s+async\s+function\s+RetellPreviewPage/);
  assert.match(page, /await\s+requireAdminPage\(['"]\/retell-preview['"]\)/);
  const envGate = page.indexOf('if (!isRetellPreviewEnvironment(process.env)) notFound()');
  const authGate = page.indexOf('await requireAdminPage(');
  const providerConfig = page.indexOf('getRetellPreviewConfig(process.env)');
  assert.ok(envGate >= 0 && envGate < authGate && authGate < providerConfig,
    'production 404 and verified staff auth must precede provider config and widget render');
});

test('Retell preview keeps production hard 404 and robots noindex', () => {
  assert.match(page, /notFound\(\)/);
  assert.match(page, /robots:\s*\{\s*index:\s*false,\s*follow:\s*false/);
  assert.doesNotMatch(page, /getChatGPTUser\(|oai-authenticated-user-email/);
});
