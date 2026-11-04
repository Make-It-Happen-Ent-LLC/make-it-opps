import assert from "node:assert/strict";
import test from "node:test";

const finishedPreviewMeta = /<meta[^>]*\bname=["']codex-preview["'][^>]*>/i;

test("renders finished production metadata without preview markers", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  const html = await response.text();
  assert.doesNotMatch(html, finishedPreviewMeta);
  assert.match(html, /<title>DJ YS \+ Make It Happen Entertainment \| Twin Cities DJs<\/title>/i);
  assert.match(html, /Live from<br\/>the booth/i);
  assert.match(html, /instagram\.com\/dj_ys\//i);
  assert.match(html, /class="mh-tickers"/i);
  assert.doesNotMatch(html, /Minnesota Wild game-night experience/);
  assert.doesNotMatch(html, /instagram\.com\/dj_ys\/reel\/CRrRRzFBZAd\//i);
  assert.match(html, /<link[^>]*\brel=["']canonical["'][^>]*\bhref=["']https:\/\/dj-ys-official\.mplsjohnnycage\.chatgpt\.site\/["'][^>]*>/i);
  assert.match(html, /<meta(?=[^>]*\bproperty=["']og:image["'])(?=[^>]*\bcontent=["']https:\/\/dj-ys-official\.mplsjohnnycage\.chatgpt\.site\/og\.png["'])[^>]*>/i);
});
