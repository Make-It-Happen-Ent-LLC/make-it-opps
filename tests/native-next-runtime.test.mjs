import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const pkg = JSON.parse(read('package.json'));

test('Next.js owns development, production builds and serving', () => {
  assert.equal(pkg.scripts.build, 'next build');
  assert.equal(pkg.scripts.start, 'next start');
  assert.equal(pkg.scripts.dev, 'next dev');
  assert.match(pkg.dependencies.next, /^16\./);
  assert.equal(pkg.scripts['build:sites'], undefined);
  assert.ok(!existsSync('worker/index.ts'));
  assert.ok(!existsSync('app/api/mcp'));
  assert.ok(!existsSync('vite.config.ts'));
});

test('Drizzle and the application target PostgreSQL with pooling and lazy configuration', () => {
  assert.match(read('drizzle.config.ts'), /dialect: "postgresql"/);
  assert.match(read('drizzle.config.ts'), /db\/neon-schema\.ts/);
  assert.match(read('db/neon.ts'), /prepare: false/);
  assert.match(read('app/api/inquiries/route.ts'), /persistNeonInquiry/);
  assert.match(read('app/api/admin/command/route.ts'), /runNeonAdminCommand/);
  assert.match(read('app/api/portal/command/route.ts'), /runNeonPortalCommand/);
});

test('private files use authorized S3 streaming over HTTPS', () => {
  assert.match(read('lib/private-storage-config.ts'), /r2\.cloudflarestorage\.com/);
  assert.match(read('lib/neon-storage.ts'), /@aws-sdk\/client-s3/);
  assert.match(read('lib/neon-storage.ts'), /forcePathStyle:\s*true/);
  const download = read('app/api/files/download/route.ts');
  assert.match(download, /await canReadNeonDocument[\s\S]*if \(!allowed\)[\s\S]*await readNeonObject/);
  assert.match(download, /private, no-store/);
});
