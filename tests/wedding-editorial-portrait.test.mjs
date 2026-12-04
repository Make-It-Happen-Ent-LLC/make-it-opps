import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url));
const sha256 = (path) => createHash('sha256').update(read(path)).digest('hex');

test('wedding hero uses the exact approved editorial photograph and retains original', () => {
  const original = 'media/redesign/wedding-dj-smile-1280.webp';
  const restored = 'media/redesign/wedding-dj-smile-adobe-portrait-1280.jpg';
  const page = read('app/components/WeddingExperience.tsx').toString();
  assert.ok(page.includes('src="/' + restored + '" alt="DJ YS behind the decks at a wedding reception"'));
  assert.ok(page.includes('fill priority unoptimized sizes="(max-width:760px) 100vw, 50vw"'));
  assert.equal(sha256('public/' + restored), 'b7518b149384a9188f8421b992a2f168ce05c710eb2e8bf41836123ca7501deb');
  assert.equal(sha256('public/' + original), '69ecb819368ed793ae9bbe83701ae746ecaa858a9347d9e16d83b05cfb701604');
});
