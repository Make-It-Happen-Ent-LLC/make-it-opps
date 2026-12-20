// Unit tests for scripts/prune-vercel-previews.mjs (pure planning/argument logic).
// Run: node --test tests/prune-vercel-previews.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

import { parseArgs, planPrune, shasMatch, UsageError } from "../scripts/prune-vercel-previews.mjs";

const HOUR = 3600 * 1000;
const NOW = Date.UTC(2026, 11, 20, 16, 0, 0);

function dep(over = {}) {
  return {
    uid: "dpl_" + Math.random().toString(36).slice(2, 10),
    target: "preview",
    readyState: "READY",
    source: "git",
    created: NOW - 1 * HOUR,
    meta: { githubCommitSha: "a".repeat(40), githubCommitRef: "feat/x" },
    ...over,
  };
}

const sha = (c) => c.repeat(40);

test("production, BUILDING and QUEUED deployments are never delete candidates", () => {
  const deployments = [
    dep({ uid: "prod", target: "production", meta: { githubCommitSha: sha("1") } }),
    dep({ uid: "building", readyState: "BUILDING", meta: { githubCommitSha: sha("2") } }),
    dep({ uid: "queued", readyState: "QUEUED", meta: { githubCommitSha: sha("3") } }),
    dep({ uid: "building-keep", readyState: "BUILDING", meta: { githubCommitSha: sha("4") } }),
  ];
  const plan = planPrune(deployments, { keepShas: [{ sha: sha("4") }], now: NOW });
  const byId = Object.fromEntries(plan.rows.map((r) => [r.uid, r]));
  // production is not even in the preview plan
  assert.equal(byId.prod, undefined);
  assert.equal(plan.productionSkipped, 1);
  assert.equal(byId.building.action, "keep");
  assert.equal(byId.queued.action, "keep");
  assert.equal(byId["building-keep"].action, "keep");
  assert.equal(plan.deleteCount, 0);
});

test("keeps exactly the newest preview per keep SHA and deletes superseded + stray previews", () => {
  const keepA = sha("a");
  const keepB = sha("b");
  const deployments = [
    dep({ uid: "a-old", created: NOW - 5 * HOUR, meta: { githubCommitSha: keepA } }),
    dep({ uid: "a-new", created: NOW - 1 * HOUR, meta: { githubCommitSha: keepA } }),
    dep({ uid: "b-only", created: NOW - 2 * HOUR, meta: { githubCommitSha: keepB } }),
    dep({ uid: "stray-git", created: NOW - 3 * HOUR, meta: { githubCommitSha: sha("c") } }),
    dep({ uid: "stray-cli", created: NOW - 0.5 * HOUR, source: "cli", meta: { githubCommitSha: sha("d") } }),
    dep({ uid: "prod", target: "production", created: NOW - 0.1 * HOUR, meta: { githubCommitSha: keepA } }),
  ];
  const plan = planPrune(deployments, {
    keepShas: [
      { sha: keepA, label: "#64" },
      { sha: keepB, label: "#67" },
    ],
    now: NOW,
  });
  const rows = Object.fromEntries(plan.rows.map((r) => [r.uid, r]));
  assert.equal(rows["a-new"].action, "keep");
  assert.match(rows["a-new"].reason, /newest for PR head aaaaaaaa \(#64\)/);
  assert.equal(rows["a-old"].action, "delete");
  assert.match(rows["a-old"].reason, /superseded for PR head aaaaaaaa/);
  assert.equal(rows["b-only"].action, "keep");
  assert.equal(rows["stray-git"].action, "delete");
  assert.equal(rows["stray-cli"].action, "delete");
  assert.match(rows["stray-cli"].reason, /ad-hoc cli preview/);
  assert.equal(rows.prod, undefined);
  assert.equal(plan.deleteCount, 3);
  assert.equal(plan.keepCount, 2);
  assert.equal(plan.previewCount, 5);
  assert.equal(plan.productionSkipped, 1);
});

test("keep SHA may be a short SHA (>= 7 chars) and matches the full deployment SHA", () => {
  const full = sha("e");
  const deployments = [dep({ uid: "e1", created: NOW - 3 * HOUR, meta: { githubCommitSha: full } })];
  const plan = planPrune(deployments, { keepShas: [{ sha: full.slice(0, 8) }], now: NOW });
  assert.equal(plan.rows[0].action, "keep");
  assert.ok(shasMatch(full, full.slice(0, 8)));
  assert.ok(!shasMatch(full, "abcdef1"));
  assert.ok(!shasMatch("", "abcdef1"));
  assert.ok(!shasMatch(full, "abc"));
});

test("keep SHA protects a cli-sourced deployment for a PR head, not just git previews", () => {
  const keep = sha("f");
  const deployments = [
    dep({ uid: "cli-head", source: "cli", created: NOW - 2 * HOUR, meta: { githubCommitSha: keep } }),
    dep({ uid: "other-cli", source: "cli", created: NOW - 2 * HOUR, meta: { githubCommitSha: sha("9") } }),
  ];
  const plan = planPrune(deployments, { keepShas: [{ sha: keep, label: "#64" }], now: NOW });
  const rows = Object.fromEntries(plan.rows.map((r) => [r.uid, r]));
  assert.equal(rows["cli-head"].action, "keep");
  assert.equal(rows["other-cli"].action, "delete");
});

test("--max-age-hours mode only deletes older ad-hoc cli previews and leaves git previews alone", () => {
  const keep = sha("a");
  const deployments = [
    dep({ uid: "cli-old", source: "cli", created: NOW - 6 * HOUR, meta: { githubCommitSha: sha("1") } }),
    dep({ uid: "cli-new", source: "cli", created: NOW - 1 * HOUR, meta: { githubCommitSha: sha("2") } }),
    dep({ uid: "cli-old-superseded", source: "cli", created: NOW - 8 * HOUR, meta: { githubCommitSha: keep } }),
    dep({ uid: "cli-head-newest", source: "cli", created: NOW - 0.2 * HOUR, meta: { githubCommitSha: keep } }),
    dep({ uid: "git-old-stray", source: "git", created: NOW - 30 * HOUR, meta: { githubCommitSha: sha("3") } }),
  ];
  const plan = planPrune(deployments, { keepShas: [{ sha: keep }], maxAgeHours: 4, now: NOW });
  const rows = Object.fromEntries(plan.rows.map((r) => [r.uid, r]));
  assert.equal(rows["cli-old"].action, "delete");
  assert.match(rows["cli-old"].reason, /older than 4h/);
  assert.equal(rows["cli-new"].action, "keep");
  assert.match(rows["cli-new"].reason, /younger than 4h/);
  assert.equal(rows["cli-head-newest"].action, "keep");
  assert.equal(rows["cli-old-superseded"].action, "delete");
  assert.equal(rows["git-old-stray"].action, "keep");
  assert.match(rows["git-old-stray"].reason, /not ad-hoc cli/);
  assert.equal(plan.deleteCount, 2);
});

test("an in-progress deployment is kept even if it is an older duplicate for a keep SHA", () => {
  const keep = sha("a");
  const deployments = [
    dep({ uid: "old-building", readyState: "BUILDING", created: NOW - 5 * HOUR, meta: { githubCommitSha: keep } }),
    dep({ uid: "new-ready", readyState: "READY", created: NOW - 1 * HOUR, meta: { githubCommitSha: keep } }),
  ];
  const plan = planPrune(deployments, { keepShas: [{ sha: keep }], now: NOW });
  const rows = Object.fromEntries(plan.rows.map((r) => [r.uid, r]));
  assert.equal(rows["old-building"].action, "keep");
  assert.match(rows["old-building"].reason, /in progress/);
  assert.equal(rows["new-ready"].action, "keep");
});

test("explicit --keep SHAs with no deployment are reported", () => {
  const deployments = [dep({ uid: "x", meta: { githubCommitSha: sha("a") } })];
  const plan = planPrune(deployments, {
    keepShas: [
      { sha: sha("a"), label: "cli --keep", explicit: true },
      { sha: sha("b"), label: "cli --keep", explicit: true },
    ],
    now: NOW,
  });
  assert.deepEqual(plan.unmatchedExplicitKeepShas, [{ sha: sha("b"), label: "cli --keep" }]);
});

test("empty keep list marks every preview as a delete candidate (main() refuses unless --no-keep)", () => {
  const plan = planPrune([dep({ uid: "p1" }), dep({ uid: "p2", source: "cli" })], { keepShas: [], now: NOW });
  assert.equal(plan.deleteCount, 2);
});

test("parseArgs handles repeatable --keep, --apply, --max-age-hours, --no-gh", () => {
  const opts = parseArgs([
    "--apply",
    "--keep",
    "5c03fa20",
    "--keep=ba9fdd44ac01bfe626d372fd5e8003d3b3926b10",
    "--max-age-hours",
    "4",
    "--no-gh",
    "--json",
  ]);
  assert.equal(opts.apply, true);
  assert.deepEqual(opts.keep, ["5c03fa20", "ba9fdd44ac01bfe626d372fd5e8003d3b3926b10"]);
  assert.equal(opts.maxAgeHours, 4);
  assert.equal(opts.useGh, false);
  assert.equal(opts.json, true);
});

test("parseArgs rejects malformed input", () => {
  assert.throws(() => parseArgs(["--keep", "not-a-sha"]), UsageError);
  assert.throws(() => parseArgs(["--keep"]), UsageError);
  assert.throws(() => parseArgs(["--max-age-hours", "0"]), UsageError);
  assert.throws(() => parseArgs(["--wat"]), UsageError);
  assert.throws(() => parseArgs(["--repo", "nope"]), UsageError);
});
