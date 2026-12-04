import assert from 'node:assert/strict';

const [origin, expected, mode] = process.argv.slice(2);
const target = new URL(origin);
const hosted = target.protocol === 'https:' && /^dj-ys-sites-migration(?:-[a-z0-9]+)*\.vercel\.app$/.test(target.hostname);
const local = target.protocol === 'http:' && ['127.0.0.1', '[::1]'].includes(target.hostname) && Boolean(target.port);
assert.ok((hosted || local) && target.pathname === '/' && !target.username && !target.password &&
  !target.hash && !target.search && (local || !target.port), 'Pass a DJ YS deployment origin or loopback URL.');
assert.match(expected ?? '', /^[a-f0-9]{40}$/, 'Pass the expected full source commit SHA.');
assert.ok(!mode || mode === '--dom-only', 'Only --dom-only may opt out of release identity (not sufficient for promotion).');

const pkg = process.env.DJYS_PLAYWRIGHT_MODULE || 'playwright';
const { chromium } = await import(pkg);
const browser = await chromium.launch();
const scenes = [
  ['Arena promo', 'sports', '/sports'], ['Arena', 'sports', '/sports'], ['Weddings', 'wedding', '/weddings'],
  ['Corporate', 'corporate', '/corporate-events'], ['Nightlife', 'nightlife', '/live-music'],
];

try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion:'reduce' });
    try {
      const response = await page.goto(target.href, { waitUntil: 'domcontentloaded' });
      assert.equal(response?.status(), 200, 'Homepage status');
      assert.equal(new URL(page.url()).origin, target.origin, 'No unexpected origin change');
      const marker = await response.headerValue('X-DJYS-Release');
      if (mode !== '--dom-only' || marker) assert.equal(marker, expected, 'Served release did not match the expected source SHA.');
      else console.log('DOM ONLY: deployed response has no X-DJYS-Release; source identity not verified.');

      // Check actual group semantics and name within its stable DOM boundary.
      const group = page.locator('.djys-scene-picker').getByRole('group', { name: 'Choose an event scene', exact: true });
      await group.waitFor({ state: 'visible', timeout: 10000 });
      assert.ok(await group.evaluate(node => node.matches('.djys-scene-options')));
      assert.equal(await group.getByRole('button').count(), 5);
      assert.equal(await page.locator('video[data-hero-scene]').getAttribute('data-hero-scene'),'arena-promo');
      assert.equal(await group.getByRole('button', { pressed:true }).getAttribute('aria-pressed'), 'true');
      assert.equal(await group.getByRole('button',{ name:'Arena promo', pressed:true, exact:true }).count(), 1);
      const cta = page.locator('.mh-hero-journey').getByRole('link', { name:'Check your date', exact:true });
      assert.equal(await cta.getAttribute('href'), '/booking');

      // Begin with a different scene so returning to Arena proves the real switch.
      for (const [name, event, explore] of [...scenes.slice(1), scenes[0]]) {
        const button = group.getByRole('button',{name,exact:true});
        await button.focus();
        await button.press('Enter');
        await group.getByRole('button',{name,pressed:true,exact:true}).waitFor();
        assert.equal(await group.getByRole('button',{pressed:true}).count(), 1);
        assert.equal(await cta.getAttribute('href'), '/booking?event=' + event);
        assert.equal(await page.locator('.mh-hero-journey').getByRole('link',{name:'Explore ' + name,exact:true}).getAttribute('href'), explore);
      }
      console.log('PASS Chromium ' + width + 'px: five scene buttons, unique pressed state, ten correct scene links.');
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
