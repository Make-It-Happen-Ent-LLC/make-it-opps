import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const expected = {
  customer: ["browse_packages", "check_event_window", "submit_inquiry"],
  operations: ["create_followup_task", "draft_proposal", "list_leads"],
};

for (const [agent, expectedTools] of Object.entries(expected)) {
  const config = JSON.parse(readFileSync(
    new URL(`../agents/${agent}/.output/.eve/compile/compiled-agent-manifest.json`, import.meta.url),
    "utf8",
  ));
  assert.equal(config.kind, "eve-agent-compiled-manifest", `${agent} missing compiled manifest`);
  const actual = config.tools.map((tool) => tool.name).sort();
  assert.deepEqual(actual, expectedTools, `${agent} has unauthorized Eve model tools`);
  const source = readFileSync(new URL(`../agents/${agent}/agent.ts`, import.meta.url), "utf8");
  assert.match(source, /defaultTools:\s*false/);
  const channel = readFileSync(new URL(`../agents/${agent}/channels/eve.ts`, import.meta.url), "utf8");
  assert.match(channel, /uploadPolicy:\s*"disabled"/);
  assert.match(channel, /verifyDJYSEveToken/);
  assert.doesNotMatch(channel, /localDev\(|auth:\s*\[none\(/);
  console.log(`${agent}: only approved tools [${actual.join(", ")}]`);
}
