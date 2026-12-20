import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { transpileModule, ModuleKind, JsxEmit } from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const source = readFileSync(process.env.HEADER_SOURCE || 'app/components/SiteHeader.tsx', 'utf8');
const code = transpileModule(source, { compilerOptions: { module: ModuleKind.CommonJS, jsx: JsxEmit.ReactJSX } }).outputText;

function renderHeader(pathname, props = {}) {
  const compiled = { exports: {} };
  const load = (name) => {
    if (name === 'next/navigation') return { usePathname: () => pathname };
    if (name === 'next/image') return { default: (props) => { const htmlProps = { ...props }; delete htmlProps.unoptimized; delete htmlProps.priority; return React.createElement('img', htmlProps); } };
    return require(name);
  };
  runInNewContext(`(function(require,module,exports){${code}\n})`, {})(load, compiled, compiled.exports);
  return renderToStaticMarkup(React.createElement(compiled.exports.SiteHeader, props));
}

test('the not-found page can explicitly request a legible paper-surface header at any unknown URL', () => {
  const html = renderHeader('/not-a-real-public-route', { surface: 'paper' });
  assert.match(html, /data-surface="paper"/);
  assert.match(readFileSync('app/not-found.tsx', 'utf8'), /<SiteHeader surface="paper"\s*\/>/);
});

for (const route of ['/', '/sports', '/weddings', '/corporate-events', '/about', '/booking', '/live', '/music', '/make-it-happen']) {
  test(`${route} renders the same labeled public navigation and working booking destination`, () => {
    const html = renderHeader(route);
    assert.match(html, /class="nm-header"/);
    assert.match(html, /aria-label="Primary"/);
    assert.match(html, />Music<\/a>/);
    assert.match(html, />About<\/a>/);
    assert.doesNotMatch(html, /href="\/(admin|portal)"/);
    const href = route === '/corporate-events' ? '/booking?event=corporate' : route === '/weddings' ? '/booking?event=wedding'
      : route === '/sports' ? '/booking?event=sports' : route === '/live' ? '/booking?event=nightlife' : '/booking';
    assert.ok(html.includes(`href="${href}"`));
  });
}

for (const route of ['/sports', '/weddings', '/corporate-events', '/music', '/live', '/make-it-happen', '/about', '/booking']) {
  test(`${route} announces the current destination to assistive technology`, () => {
    const html = renderHeader(route);
    assert.match(html, new RegExp(`href="${route}(?:\\?event=[^"]+)?" aria-current="page"`));
  });
}

test('the old media URL forwards to the canonical music destination', () => {
  assert.match(readFileSync('app/media/page.tsx', 'utf8'), /permanentRedirect\(['"]\/music['"]\)/);
  assert.doesNotMatch(renderHeader('/music'), /href="\/media"/);
});
