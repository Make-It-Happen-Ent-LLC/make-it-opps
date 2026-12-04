import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const tsconfig = JSON.parse(readFileSync(new URL("../tsconfig.json", import.meta.url), "utf8"));

test("production build is a native Next.js build for Vercel", () => {
  assert.equal(packageJson.scripts.build, "next build");
  assert.equal(packageJson.scripts.start, "next start");
  assert.equal(packageJson.scripts.dev, "next dev");
});

test("the migration retains a separate explicit legacy Sites build path", () => {
  assert.match(packageJson.scripts["build:sites"], /build-verified\.sh/);
});

test("Next.js typechecking ignores obsolete Cloudflare-only tooling", () => {
  for (const filename of ["vite.config.ts", "build/sites-vite-plugin.ts"]) {
    assert.ok(tsconfig.exclude.includes(filename), `${filename} should not be part of the Next.js typecheck`);
  }
});

test("no Next.js entrypoint statically imports the Cloudflare Workers runtime", () => {
  for (const filename of ["db/index.ts", "app/api/mcp/route.ts", "app/api/mcp/tokens/route.ts"]) {
    const body = readFileSync(new URL(`../${filename}`, import.meta.url), "utf8");
    assert.doesNotMatch(body, /^import\s+\{\s*env\s*\}\s+from\s+["']cloudflare:workers["']/m, `${filename} eagerly imports a Worker-only module`);
  }
});

test("native Next build resolves legacy Worker bindings to a fail-closed adapter", () => {
  const config = readFileSync(new URL("../next.config.ts",import.meta.url),"utf8");
  assert.match(config,/['"]cloudflare:workers['"]\s*:/);
  const shim=readFileSync(new URL("../lib/runtime/cloudflare-node.ts",import.meta.url),"utf8");
  assert.match(shim,/export const env = Object.freeze\(\{\}\)/);
});
