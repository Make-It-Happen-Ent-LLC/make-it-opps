import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeReleaseSha, resolveReleaseSha } from "../lib/release-sha.mjs";

test("release SHA helper accepts only 40-character hex commits", () => {
  assert.equal(normalizeReleaseSha("FCEBF3CD4B598712CD9DA581DA50D4AE3C7C407E"), "fcebf3cd4b598712cd9da581da50d4ae3c7c407e");
  assert.equal(normalizeReleaseSha("not-a-sha"), undefined);
  assert.equal(normalizeReleaseSha(""), undefined);
});

test("release SHA helper prefers explicit env over git metadata", () => {
  const sha = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
  assert.equal(resolveReleaseSha({ VERCEL_GIT_COMMIT_SHA: sha, DJYS_RELEASE_COMMIT: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" }, "/tmp"), sha);
  assert.equal(resolveReleaseSha({ DJYS_RELEASE_COMMIT: sha }, "/tmp"), sha);
});

test("release SHA helper can recover a baked .release-sha marker", () => {
  const dir = mkdtempSync(join(tmpdir(), "djys-release-"));
  const sha = "cccccccccccccccccccccccccccccccccccccccc";
  writeFileSync(join(dir, ".release-sha"), `${sha}\n`);
  assert.equal(resolveReleaseSha({}, dir), sha);
});

test("release SHA helper prefers the current Git commit over a stale marker", () => {
  const dir = mkdtempSync(join(tmpdir(), "djys-release-git-"));
  execSync("git init", { cwd: dir, stdio: "ignore" });
  execSync("git config user.email djys@example.test && git config user.name djys", { cwd: dir, stdio: "ignore" });
  writeFileSync(join(dir, "README"), "one\n");
  execSync("git add README && git commit -m one", { cwd: dir, stdio: "ignore" });
  const first = execSync("git rev-parse HEAD", { cwd: dir }).toString().trim();
  writeFileSync(join(dir, ".release-sha"), `${first}\n`);
  writeFileSync(join(dir, "README"), "two\n");
  execSync("git add README && git commit -m two", { cwd: dir, stdio: "ignore" });
  const second = execSync("git rev-parse HEAD", { cwd: dir }).toString().trim();
  assert.notEqual(first, second);
  assert.equal(resolveReleaseSha({}, dir), second);
});

test("release SHA helper ignores a leftover marker on Vercel", () => {
  const dir = mkdtempSync(join(tmpdir(), "djys-release-vercel-"));
  const sha = "dddddddddddddddddddddddddddddddddddddddd";
  writeFileSync(join(dir, ".release-sha"), `${sha}\n`);
  assert.equal(resolveReleaseSha({ VERCEL: "1" }, dir), undefined);
});

test("Vercel CLI uploads exclude the local release marker", () => {
  assert.match(readFileSync(".vercelignore", "utf8"), /^\.release-sha$/m);
});

test("CLI production deploys pass the current commit as DJYS_RELEASE_COMMIT", () => {
  const script = readFileSync("scripts/vercel-prod.sh", "utf8");
  const readme = readFileSync("README.md", "utf8");
  assert.match(script, /DJYS_RELEASE_COMMIT=\$\{sha\}/);
  assert.match(script, /git rev-parse HEAD/);
  assert.match(readme, /scripts\/vercel-prod\.sh/);
});

test("next.config emits X-DJYS-Release from the shared resolver", () => {
  const config = readFileSync("next.config.ts", "utf8");
  assert.match(config, /resolveReleaseSha/);
  assert.match(config, /X-DJYS-Release/);
});
