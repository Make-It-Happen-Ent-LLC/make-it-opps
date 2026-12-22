import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isCanonicalOrigin } from "../scripts/factory-preflight.mjs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("both Eve agents use native Gateway model IDs with the existing limits and no provider endpoint", () => {
  for (const name of ["customer", "operations"]) {
    const source = read("agents/" + name + "/agent.ts");
    assert.match(source, /model:\s*"google\/gemini-2\.5-flash-lite"/);
    assert.match(source, /modelContextWindowTokens:\s*32768/);
    assert.match(source, /sessionUsage:/);
    assert.match(source, /sessionTimeoutMs:/);
    assert.doesNotMatch(source, /createOpenAI|apiKey|baseURL|omniroute/i);
  }
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.dependencies["@ai-sdk/openai-compatible"], undefined);
  assert.equal(pkg.dependencies["@ai-sdk/openai"], undefined);
  assert.equal(pkg.scripts["verify:eve"], "node scripts/verify-eve.mjs");
  assert.match(read(".env.example"), /^DJYS_EVE_ENABLED=false$/m);
  assert.match(read(".env.example"), /^DJYS_BOOKING_DECISIONS=false$/m);
});

test("factory preflight accepts only the canonical repository, including SSH clones", () => {
  for (const url of ["https://github.com/Make-It-Happen-Ent-LLC/make-it-opps.git", "git@github.com:Make-It-Happen-Ent-LLC/make-it-opps.git", "ssh://git@github.com/Make-It-Happen-Ent-LLC/make-it-opps"])
    assert.ok(isCanonicalOrigin(url));
  for (const url of ["https://github.com/other/make-it-opps.git", "https://github.com/Make-It-Happen-Ent-LLC/dj-ys-official.git", "https://github.com.evil.test/Make-It-Happen-Ent-LLC/make-it-opps"])
    assert.equal(isCanonicalOrigin(url), false);
});

test("CI uses the repository-defined factory gate with all native tasks, audit and real Eve compiler", () => {
  const workflow = read(".github/workflows/ci.yml");
  assert.match(workflow, /npm run factory:bootstrap/);
  assert.match(workflow, /npm run factory:verify/);
  const gate = read("scripts/factory-verify.mjs");
  const native = JSON.parse(read("turbo.json")).tasks;
  for (const [name, task] of Object.entries(native)) {
    assert.ok(task.tags.includes("ci"));
    assert.ok(gate.includes(JSON.stringify(name)), name);
  }
  assert.match(gate, /"verify:eve"/);
  assert.match(gate, /"audit", "--omit=dev"/);
});
