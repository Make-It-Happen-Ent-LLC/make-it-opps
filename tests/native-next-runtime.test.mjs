import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const config = JSON.parse(readFileSync(new URL('../tsconfig.json', import.meta.url), 'utf8'));
test('production uses native Next and PostgreSQL configuration', () => {
 assert.equal(pkg.scripts.build, 'next build');
 assert.equal(pkg.scripts.start, 'next start');
 assert.equal(pkg.scripts.dev, 'next dev');
 assert.equal(pkg.scripts['db:generate'], 'drizzle-kit generate --config drizzle.config.ts');
 assert.equal(pkg.engines.node, '>=24.0.0');
 assert.ok(!('types' in config.compilerOptions));
 assert.ok(existsSync(new URL('../db/neon-schema.ts', import.meta.url)));
 const storage = readFileSync(new URL('../lib/neon-storage.ts', import.meta.url), 'utf8');
 assert.match(storage, /@aws-sdk\/client-s3/);
 assert.match(storage, /forcePathStyle:\s*true/);
});
