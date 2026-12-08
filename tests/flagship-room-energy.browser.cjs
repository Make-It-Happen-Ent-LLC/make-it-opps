/*
 * Chromium regression checks, separately from repository unit tests.
 * Set either ROOM_ENERGY_PREVIEW_URL (authorized preview) or
 * ROOM_ENERGY_FIXTURE_URL (isolated fixture whose ?kind param supplies the page kind).
 * Optional: CHROME_BIN and PLAYWRIGHT_MODULE to use existing local dependencies.
 */
const assert = require('node:assert/strict');

const preview = process.env.ROOM_ENERGY_PREVIEW_URL;
const fixture = process.env.ROOM_ENERGY_FIXTURE_URL;
if (!preview && !fixture) throw Error('Set ROOM_ENERGY_PREVIEW_URL or ROOM_ENERGY_FIXTURE_URL.');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const sizes = [320, 390, 768, 1440];
const targets = [
  { path: '/weddings', kind: 'wedding', cue: /first dance follow the planner/ },
  { path: '/corporate-events', kind: 'corporate', cue: /Speaker walk-ons, award presentations/ },
];
async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, headless: true });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    for (const width of sizes) {
      await page.setViewportSize({ width, height: 844 });
      for (const target of targets) {
        const url = fixture ? new URL(fixture) : new URL(target.path, preview);
        if (fixture) url.searchParams.set('kind', target.kind);
        await page.goto(url.href, { waitUntil: 'domcontentloaded' });
        const room = page.getByRole('region', { name: /How does DJ YS/ });
        const tabs = room.getByRole('tablist');
        const first = tabs.getByRole('tab', { name: 'Cocktail Hour' });
        const formalities = tabs.getByRole('tab', { name: 'Formalities' });
        const panel = room.getByRole('tabpanel');
        await formalities.click();
        assert.match(await panel.innerText(), target.cue);
        assert.doesNotMatch(await panel.innerText(), /\d+ dB/);
        const layout = await room.evaluate(section => {
          const workspace = section.querySelector('.room-energy-workspace');
          const tabs = section.querySelector('.room-energy-tabs');
          const panel = section.querySelector('.room-energy-panel:not([hidden])');
          const graph = section.querySelector('.room-energy-graph');
          const dim = el => el.getBoundingClientRect();
          const tabMeasures = [...tabs.querySelectorAll('button')].map(el => [dim(el).width, dim(el).height]);
          return {
            roomOverflow: workspace.scrollWidth > workspace.clientWidth,
            gap: dim(panel).top - dim(tabs).bottom,
            chartAfter: dim(graph).top >= dim(panel).bottom - 1,
            chartLeft: dim(graph).right <= dim(panel).left + 1,
            tabMeasures,
            animation: getComputedStyle(panel).animationName,
          };
        });
        const label = `${width}px ${target.kind}`;
        assert.equal(layout.roomOverflow, false, label);
        assert.ok(layout.gap < 16, label + ' should render selected detail immediately below tabs');
        assert.equal(width <= 760 ? layout.chartAfter : layout.chartLeft, true, label);
        assert.equal(layout.animation, 'none', label);
        assert.ok(layout.tabMeasures.every(([w,h])=>w >= 44 && h >= 44), label);
        await formalities.press('Home');
        assert.equal(await first.getAttribute('aria-selected'), 'true', label);
        assert.equal(await first.evaluate(el=>el===document.activeElement), true, label);
        assert.match(await panel.innerText(), /68–72 dB/);
        await first.press('ArrowLeft');
        assert.match(await panel.innerText(), /90–94 dB/);
        await page.keyboard.press('Tab');
        assert.equal(await panel.evaluate(el=>el===document.activeElement), true, label);
        const zoomStyle = await page.addStyleTag({ content: 'html { font-size: 200% !important }' });
        const largeText = await room.evaluate(section => {
          const width = document.documentElement.clientWidth;
          const wordBreaks = [...section.querySelectorAll('.room-energy-tabs button span:last-child')].flatMap(span => {
            const content = span.firstChild;
            if (!content || content.nodeType !== Node.TEXT_NODE) return [];
            return [...content.textContent.matchAll(/\S+/g)].filter(word => {
              const range = document.createRange();
              range.setStart(content, word.index);
              range.setEnd(content, word.index + word[0].length);
              return range.getClientRects().length > 1;
            }).map(word => word[0]);
          });
          const outside = [...section.querySelectorAll('.room-energy-tabs button, .room-energy-panel:not([hidden]), .room-energy-graph')]
            .some(el => el.getBoundingClientRect().right - width > 1);
          return { wordBreaks, outside, roomOverflow: section.scrollWidth > section.clientWidth };
        });
        assert.deepEqual(largeText, {wordBreaks: [], outside: false, roomOverflow: false}, label + ' at 200% text size');
        await zoomStyle.evaluate(el => el.remove());
        process.stdout.write(`PASS ${label} at 100% and at 200% text size\n`);
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
