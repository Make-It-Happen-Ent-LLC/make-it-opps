import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseJournalEntry, readPublishedJournal } from '../lib/djys-journal.ts';

const src = (fields = '', content = '## The cue\n\nKeep one clear handoff.') => `---
title: Test story
description: A short summary
category: Weddings
image: /media/owner-selects/wedding-couple-and-room.webp
alt: An example image
related: weddings
${fields}
---

${content}
`;
test('only explicit published posts become public, with stable ordering', () => {
  const dir = mkdtempSync(join(tmpdir(), 'djys-cms-'));
  try {
    writeFileSync(join(dir, 'second.md'), src('status: published\norder: 2'));
    writeFileSync(join(dir, 'first.md'), src('status: published\norder: 1'));
    writeFileSync(join(dir, 'private.md'), src('status: draft', '## SECRET-DRAFT\nBroken body'));
    writeFileSync(join(dir, 'default.md'), src('', 'Private by default.'));
    writeFileSync(join(dir, 'typo.md'), src('status: publishd'));
    symlinkSync(join(dir, 'first.md'), join(dir, 'symlink.md'));
    const posts = readPublishedJournal(dir);
    assert.deepEqual(posts.map(e => e.slug), ['first', 'second']);
    assert.equal(JSON.stringify(posts).includes('SECRET-DRAFT'), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('known valid markup becomes safe structured copy; arbitrary HTML is rejected', () => {
  const good = parseJournalEntry('test-note', src('status: published', '## The cue\n\n**Clear** instructions.\n\n- Keep it short.\n- Hear the cue.'));
  assert.equal(good.sections[0].heading, 'The cue');
  assert.deepEqual(good.sections[0].blocks[0], { type: 'paragraph', text: 'Clear instructions.' });
  assert.deepEqual(good.sections[0].blocks[1], { type: 'list', ordered: false, items: ['Keep it short.', 'Hear the cue.'] });
  assert.throws(() => parseJournalEntry('test-note', src('status: published', '## The cue\n\n<iframe src="/"></iframe>')), /unsupported/i);
  assert.throws(() => parseJournalEntry('test-note', src('status: published').replace('/media/owner-selects/wedding-couple-and-room.webp', '//bad.test/file.webp')), /local public image/i);
  assert.equal(parseJournalEntry('private', src('status: draft', '<iframe>not published</iframe>')), undefined);
});
test('migrated entries retain the current URLs, story order, and editorial content', () => {
  const entries = readPublishedJournal();
  assert.deepEqual(entries.map(e => e.slug), ['give-the-first-dance-room', 'what-an-arena-cue-has-to-do', 'start-with-the-run-of-show']);
  assert.equal(entries[0].title, 'Give the first dance room.');
  assert.equal(entries[0].sections.length, 3);
  assert.ok(entries[2].sections[2].blocks[0].text.includes('soundcheck'));
});
