import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const tsconfig = JSON.parse(readFileSync(new URL("../tsconfig.json", import.meta.url), "utf8"));

test("production build is a native Next.js build for Vercel", () => {
  assert.equal(packageJson.scripts.build, "next build");
  assert.equal(packageJson.scripts.start, "next start");
  assert.equal(packageJson.scripts.dev, "next dev");
});

test("the obsolete Sites build path and its scripts are removed", () => {
  for (const script of ["build:sites", "dev:sites", "start:sites", "validate:artifact", "preflight", "install:ci"]) {
    assert.equal(packageJson.scripts[script], undefined, `${script} should not be a package script`);
  }
  for (const script of ["lint", "db:generate", "verify"]) {
    assert.doesNotMatch(packageJson.scripts[script], /sites-env\.sh|npm run preflight/, `${script} should not depend on removed Sites tooling`);
  }
});

test("Next.js typechecking has no obsolete Cloudflare-only tooling to ignore", () => {
  for (const filename of ["vite.config.ts", "build/sites-vite-plugin.ts"]) {
    assert.ok(!existsSync(new URL(`../${filename}`, import.meta.url)), `${filename} should not exist in the Next.js project`);
    assert.ok(!tsconfig.exclude.includes(filename), `${filename} should not need a typecheck exclusion`);
  }
  assert.ok(tsconfig.exclude.includes("node_modules"));
});

test("no Next.js entrypoint statically imports the Cloudflare Workers runtime", () => {
  for (const filename of ["db/index.ts", "app/api/mcp/route.ts", "app/api/mcp/tokens/route.ts"]) {
    const body = readFileSync(new URL(`../${filename}`, import.meta.url), "utf8");
    assert.doesNotMatch(body, /^import\s+\{\s*env\s*\}\s+from\s+["']cloudflare:workers["']/m, `${filename} eagerly imports a Worker-only module`);
  }
});
