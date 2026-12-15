import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { documentedCareer } from '../lib/djys-about-sources.ts';

test('Cinema links to a single sourced career timeline on About', () => {
  assert.match(fs.readFileSync('app/components/CinemaHome.tsx','utf8'), /href="\/about"/);
  const about = fs.readFileSync('app/components/IdentityPages.tsx','utf8');
  assert.equal(about.match(/documentedCareer\.map/g)?.length,1);
  assert.match(about,/dateTime/);
  assert.equal(documentedCareer.length,3);
  for (const entry of documentedCareer) {
    assert.ok(entry.sources.length > 0);
    assert.ok(entry.sources.every(s=>s.href.startsWith('https://')));
    assert.doesNotMatch(entry.copy,/exclusive|Anthony Edwards|inauguration/i);
  }
});
