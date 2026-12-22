import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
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

test("next.config emits X-DJYS-Release from the shared resolver", () => {
  const config = readFileSync("next.config.ts", "utf8");
  assert.match(config, /resolveReleaseSha/);
  assert.match(config, /X-DJYS-Release/);
});
