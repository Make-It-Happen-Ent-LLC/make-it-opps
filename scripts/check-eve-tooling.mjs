import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const expected = {
  customer: ["browse_packages", "check_event_window", "submit_inquiry"],
  operations: ["create_followup_task", "draft_proposal", "find_businesses", "list_leads"],
};

// A workspace build emits the service graph. Inspect each agent directly
// so a missing or stale local manifest cannot determine the result.
execFileSync("eve", ["build"], { stdio: "inherit" });
for (const [agent, expectedTools] of Object.entries(expected)) {
  const config = JSON.parse(execFileSync("eve", ["info", "--agent", agent, "--json"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  }));
  assert.equal(config.status, "ready", `${agent} did not compile`);
  assert.equal(config.diagnostics.errors, 0, `${agent} has discovery errors`);
  const actual = config.tools.sort();
  assert.deepEqual(actual, expectedTools, `${agent} has unauthorized Eve model tools`);
  const source = readFileSync(new URL(`../agents/${agent}/agent.ts`, import.meta.url), "utf8");
  assert.match(source, /defaultTools:\s*false/);
  const channel = readFileSync(new URL(`../agents/${agent}/channels/eve.ts`, import.meta.url), "utf8");
  assert.match(channel, /uploadPolicy:\s*"disabled"/);
  assert.match(channel, /verifyDJYSEveToken/);
  assert.doesNotMatch(channel, /localDev\(|auth:\s*\[none\(/);
  console.log(`${agent}: only approved tools [${actual.join(", ")}]`);
}
