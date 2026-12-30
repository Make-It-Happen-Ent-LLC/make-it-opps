import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { catalogEntries, catalogComponentNames } from "../lib/catalog.ts";
import media from "../lib/media-registry.json" with { type: "json" };

// Compare against the original site, before the root replacement.
const ref = process.argv[2] ?? "06c2fd8";
const files = execFileSync("git", ["ls-tree", "-r", "--name-only", ref], { encoding: "utf8" }).trim().split("\n");
const tsx = files.filter(path => path.endsWith(".tsx"));
const marketing = tsx.filter(path =>
  /^app\/(?:blog\/|media\/|rooms\/|thank-you\/|\[\.\.\.slug\]\/|[^/]+\.tsx$)/.test(path) ||
  /^app\/components\/(?!(?:admin|auth|eve|portal)\/|(?:GuestListForm|ProposalResponse)\.tsx$)/.test(path));
const assets = files.filter(path => /^(public|private-assets|media-source)\//.test(path) && path !== "private-assets/README.md");
assert.deepEqual(catalogEntries.map(entry => entry.sourcePath).sort(), marketing.sort());
assert.equal(new Set(catalogEntries.map(entry => entry.name)).size, marketing.length);
assert(catalogEntries.every(entry => catalogComponentNames.includes(entry.name)));
assert.deepEqual(media.map(entry => entry.path).sort(), assets.sort());
console.log({ marketing: marketing.length, excluded: tsx.length - marketing.length, assets: assets.length });
