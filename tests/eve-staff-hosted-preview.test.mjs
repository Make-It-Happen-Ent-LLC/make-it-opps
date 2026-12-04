import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  canUseStaffPreviewCapability, staffEvePreviewBranch, staffEvePreviewEnabled,
} from "../lib/staff-eve-preview.ts";
import { requireEveStaff } from "../lib/eve-access.ts";

const authorizedEnv = {
  VERCEL_ENV: "preview",
  VERCEL_GIT_COMMIT_REF: staffEvePreviewBranch,
  DJYS_EVE_STAFF_PREVIEW: "true",
};
const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("staff Eve requires a hosted preview and express branch flag", () => {
  assert.equal(staffEvePreviewEnabled(authorizedEnv), true);
  assert.equal(staffEvePreviewEnabled({ ...authorizedEnv, VERCEL_GIT_COMMIT_REF: undefined }), true);
  for (const env of [
    {},
    { ...authorizedEnv, VERCEL_ENV: "production" },
    { ...authorizedEnv, VERCEL_ENV: "development" },
    { ...authorizedEnv, VERCEL_GIT_COMMIT_REF: "main" },
    { ...authorizedEnv, VERCEL_GIT_COMMIT_REF: "other-preview-branch" },
    { ...authorizedEnv, DJYS_EVE_STAFF_PREVIEW: "false", DJYS_EVE_ENABLED: "true" },
  ]) {
    assert.equal(staffEvePreviewEnabled(env), false);
  }
});

test("authorized preview staff can read but never write using the real operations authorization guard", async (t) => {
  const previous = { ...process.env };
  Object.assign(process.env, authorizedEnv, { DJYS_BOOTSTRAP_OWNER_SUBJECT: "user_FakePreviewOwner" });
  t.after(() => {
    for (const key of [...Object.keys(authorizedEnv), "DJYS_BOOTSTRAP_OWNER_SUBJECT"]) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  });
  const actor = {
    principalType: "user",
    principalId: "user_FakePreviewOwner",
    attributes: { channel: "operations", email: "owner@example.test" },
  };
  const ctx = { session: { auth: { current: actor, initiator: actor } } };
  assert.equal(canUseStaffPreviewCapability("snapshot.sales"), true);
  assert.equal((await requireEveStaff(ctx, "snapshot.sales")).role, "owner");
  for (const capability of ["task.write", "proposal.write"]) {
    assert.equal(canUseStaffPreviewCapability(capability), false);
    await assert.rejects(requireEveStaff(ctx, capability), /does not allow this CRM action/);
  }
  const wrongOwner = { ...actor, principalId: "user_DifferentPreviewOwner" };
  await assert.rejects(requireEveStaff(
    { session: { auth: { current: actor, initiator: wrongOwner } } }, "snapshot.sales"
  ), /not authorized/);
  await assert.rejects(requireEveStaff(
    { session: { auth: { current: { ...actor, attributes: { channel: "customer" } } } } }, "snapshot.sales"
  ), /not authorized/);
  process.env.VERCEL_ENV = "production";
  await assert.rejects(requireEveStaff(ctx, "snapshot.sales"), /does not allow this CRM action/);
});

test("staff token, service and admin UI enforce the same preview guard with identity and ownership preserved", () => {
  const token = source("../app/api/eve/operations-token/route.ts");
  assert.ok(token.indexOf("if (!staffEvePreviewEnabled())") < token.indexOf("await requireAdminApi()"));
  assert.match(token, /Same-origin request required/);
  assert.match(token, /private, no-store/);
  assert.match(token, /channel: "operations"/);
  const eveChannel = source("../agents/operations/channels/eve.ts");
  for (const fn of ["staffEvePreviewEnabled", "verifyDJYSEveToken", "resolveEveStaffIdentity", "isEveSessionOwner", "claimEveSessionOwner"])
    assert.ok(eveChannel.includes(fn));
  for (const path of ["../app/admin/page.tsx", "../app/admin/eve/page.tsx"]) {
    assert.match(source(path), /requireAdminPage\(/);
    assert.match(source(path), /staffEvePreviewEnabled\(\)/);
  }
  assert.match(source("../agents/operations/tools/create_followup_task.ts"), /requireEveStaff\(ctx, "task.write"\)/);
  assert.match(source("../agents/operations/tools/draft_proposal.ts"), /requireEveStaff\(ctx, "proposal.write"\)/);
  const agent = source("../agents/operations/agent.ts");
  assert.match(agent, /model: "openai\/gpt-5\.4-mini"/);
  assert.doesNotMatch(agent, /omniroute|OPENAI_API_KEY|AI_GATEWAY_API_KEY/i);
});
