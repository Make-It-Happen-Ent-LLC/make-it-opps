import test from "node:test";
import assert from "node:assert/strict";
import { agentCommandPolicy } from "../lib/agent-command-policy.ts";

test("agent actions are limited by the staff role and unknown commands fail closed", () => {
  assert.equal(agentCommandPolicy("sales", "lead.note"), "direct");
  assert.equal(agentCommandPolicy("sales", "staff.upsert"), "denied");
  assert.equal(agentCommandPolicy("unknown", "lead.note"), "denied");
  assert.equal(agentCommandPolicy("owner", "constructor"), "denied");
  assert.equal(agentCommandPolicy("owner", "future.command"), "denied");
});

test("financial, access, external and destructive actions require approval", () => {
  for (const command of [
    "payment.status", "portal.invite", "portal.revoke", "staff.upsert",
    "staff.status", "booking.status", "event.update", "proposal.status",
    "integration.status", "credential.status",
    "package.update", "package.archive", "show.update", "show.archive",
  ]) assert.equal(agentCommandPolicy("owner", command), "approval", command);
  assert.equal(agentCommandPolicy("owner", "task.create"), "direct");
});
