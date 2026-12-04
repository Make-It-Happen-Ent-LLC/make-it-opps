import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { publicMediaAssets, servedMediaPaths } from '../lib/public-media.mjs';

const url = new URL(process.argv[2] ?? 'invalid');
const fixture = url.protocol === 'http:' && ['127.0.0.1', '[::1]'].includes(url.hostname) && Boolean(url.port);
const hosted = url.origin === 'https://dj-ys-media.johnnyc.workers.dev';
assert.ok((hosted || fixture) && url.pathname === '/' && !url.username && !url.password &&
  !url.search && !url.hash, 'Pass the exact DJ YS Worker origin or an explicit HTTP loopback fixture port.');
const request = (path, options) => fetch(url.origin + path, {
  ...options, redirect: 'manual', signal: AbortSignal.timeout(15_000),
});
const inputs = await Promise.all(servedMediaPaths.map(async path => ({
  path, mime: publicMediaAssets[path], source: await readFile(new URL('../public' + path, import.meta.url)),
})));
const bytes = async (res) => Buffer.from(await res.arrayBuffer());
const digest = (data) => createHash('sha256').update(data).digest('hex');

let headReports = [];
for (let pass = 0; pass < 6; pass++) {
  headReports = await Promise.all(inputs.map(async ({path, source}) => {
    try {
      const r = await request(path, {method:'HEAD'});
      return r.status === 200 && Number(r.headers.get('content-length')) === source.length
        ? null : `${path} ${r.status} length=${r.headers.get('content-length')}`;
    } catch (e) { return `${path} ${e.message}`; }
  }));
  if (headReports.every(x => x === null)) break;
  console.log('WAITING FOR READY (attempt ' + (pass + 1) + '):', headReports.filter(Boolean).join(', '));
  if (pass < 5) await sleep(2_000);
}
assert.ok(headReports.every(x => x === null), 'NOT READY: propagation, configuration, or assets are still pending; playback was not tested.');
console.log('READY: all ' + inputs.length + ' HEAD lengths match the checked-in assets.');
for (const {path, mime, source} of inputs) {
  const full = await request(path);
  assert.equal(full.status, 200, path + ' full GET');
  assert.equal(full.headers.get('content-type'), mime, path + ' MIME');
  assert.equal(Number(full.headers.get('content-length')), source.length, path + ' full length');
  assert.equal(digest(await bytes(full)), digest(source), path + ' full SHA-256');
  const end = Math.min(source.length, 65536);
  for (const [range, start, stop] of [
    ['0-65535', 0, end], ['-3', Math.max(0, source.length - 3), source.length],
  ]) {
    const part = await request(path, {headers:{range:'bytes=' + range}});
    assert.equal(part.status, 206, path + ' partial ' + range);
    assert.equal(part.headers.get('content-range'), `bytes ${start}-${stop - 1}/${source.length}`, path);
    assert.equal(Number(part.headers.get('content-length')), stop - start, path + ' partial length');
    assert.deepEqual(await bytes(part), source.subarray(start, stop), path + ' partial bytes');
  }
  const invalid = await request(path, {headers:{range:`bytes=${source.length}-`}});
  assert.equal(invalid.status, 416, path);
  assert.equal(invalid.headers.get('content-range'), `bytes */${source.length}`, path);
  console.log('PASS', path);
}
for (const path of ['/', '/media/archive/reel-999.mp4', '/media/archive/reel-%30%31.mp4', '/media/private-object.mp4']) {
  assert.equal((await request(path)).status, 404, path + ' must not be public');
}

if (process.argv.includes('--browser')) {
  let playwright;
  try { playwright = await import(process.env.DJYS_PLAYWRIGHT_MODULE ?? 'playwright'); }
  catch (err) { throw new Error('Browser verification requested: provide installed Playwright via DJYS_PLAYWRIGHT_MODULE.', {cause:err}); }
  const browser = await playwright.chromium.launch({
    ...(process.env.DJYS_CHROME_EXECUTABLE ? { executablePath: process.env.DJYS_CHROME_EXECUTABLE } : {}),
  });
  try {
    const page = await browser.newPage();
    await page.route(url.origin + '/__media-regression-browser', r => r.fulfill({
      status:200, contentType:'text/html', body:'<!DOCTYPE html><title>Hosted media regression</title>',
    }));
    await page.goto(url.origin + '/__media-regression-browser');
    await page.evaluate(async () => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      document.body.append(video);
      function wait(name) {
        return new Promise((resolve,reject) => {
          const timer = setTimeout(() => reject(new Error('Timed out: '+name)), 15000);
          video.addEventListener(name, () => { clearTimeout(timer); resolve(); }, { once: true });
          video.addEventListener('error', () => { clearTimeout(timer); reject(new Error(video.error?.message)); }, { once:true });
        });
      }
      const loaded = wait('loadedmetadata');
      video.src = '/media/arena-hero-original-1080.mp4';
      await loaded;
      if (!Number.isFinite(video.duration) || video.duration < 1) throw new Error('Invalid Arena duration');
      const target = video.duration * 0.72;
      const seeked = wait('seeked');
      video.currentTime = target;
      await seeked;
      if (Math.abs(video.currentTime - target) > .25 || video.readyState < 2) throw new Error('Arena seek did not decode a frame');
    });
    console.log('PASS Chromium Arena 1080p seek/decode');
  } finally { await browser.close(); }
} else console.log('SKIP browser seek (optional --browser, requires installed Playwright/Chromium)');
