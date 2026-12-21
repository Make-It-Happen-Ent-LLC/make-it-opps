import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { verifiedNeonIdentity, isBootstrapOwner } from "../lib/auth-identity.ts";
import { safeAuthReturnPath } from "../lib/auth-redirect.ts";

const user = {
  id: "neon_user_verified",
  email: " OWNER@Example.com ",
  emailVerified: true,
  name: "DJ YS",
};

test("only a verified email on a matching Neon Auth subject can sign in", () => {
  assert.deepEqual(verifiedNeonIdentity("neon_user_verified", user), {
    providerSubject: "neon_user_verified",
    displayName: "DJ YS",
    email: "owner@example.com",
    fullName: "DJ YS",
  });
  assert.equal(verifiedNeonIdentity("neon_user_other", user), null);
  assert.equal(verifiedNeonIdentity(null, user), null);
  assert.equal(verifiedNeonIdentity("neon_user_verified", { ...user, emailVerified: false }), null);
});

test("return paths are same-origin relative and cannot loop into authentication", () => {
  assert.equal(safeAuthReturnPath("/portal?group=12"), "/portal?group=12");
  assert.equal(safeAuthReturnPath("https://attacker.com"), "/");
  assert.equal(safeAuthReturnPath("//attacker.com/path"), "/");
  assert.equal(safeAuthReturnPath("/\\attacker.com"), "/");
  assert.equal(safeAuthReturnPath("/sign-in"), "/");
  assert.equal(safeAuthReturnPath("/sign-out?return_to=/admin"), "/");
  assert.equal(safeAuthReturnPath("/sign-up/verify"), "/");
});

test("the Vercel identity adapter cannot authenticate on client-supplied Sites headers", () => {
  const code = readFileSync(new URL("../app/chatgpt-auth.ts", import.meta.url), "utf8");
  assert.match(code, /getSession/);
  assert.match(code, /verifiedNeonIdentity/);
  assert.doesNotMatch(code, /@clerk\/nextjs/);
});

test("bootstrap owner requires exact provider subject rather than a matching email", () => {
  const identity = verifiedNeonIdentity("neon_user_verified", user);
  assert.equal(isBootstrapOwner(identity, "neon_user_verified"), true);
  assert.equal(isBootstrapOwner(identity, "owner@example.com"), false);
  assert.equal(isBootstrapOwner(identity, "neon_user_else"), false);
  assert.equal(isBootstrapOwner(identity, undefined), false);
});
