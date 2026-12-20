import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { verifiedClerkIdentity, isBootstrapOwner } from "../lib/auth-identity.ts";
import { safeAuthReturnPath } from "../lib/auth-redirect.ts";

const user = {
  id: "user_verified",
  primaryEmailAddressId: "email_primary",
  emailAddresses: [
    { id: "email_other", emailAddress: "secondary@example.com", verification: { status: "verified" } },
    { id: "email_primary", emailAddress: " OWNER@Example.com ", verification: { status: "verified" } },
  ],
  firstName: "DJ",
  lastName: "YS",
};

test("only a verified primary email on a matching Clerk subject can sign in", () => {
  assert.deepEqual(verifiedClerkIdentity("user_verified", user), {
    providerSubject: "user_verified",
    displayName: "DJ YS",
    email: "owner@example.com",
    fullName: "DJ YS",
  });
  assert.equal(verifiedClerkIdentity("user_other", user), null);
  assert.equal(verifiedClerkIdentity(null, user), null);
  assert.equal(verifiedClerkIdentity("user_verified", { ...user, emailAddresses: [
    { id: "email_primary", emailAddress: "owner@example.com", verification: { status: "unverified" } }
  ] }), null);
});

test("return paths are same-origin relative and cannot loop into authentication", () => {
  assert.equal(safeAuthReturnPath("/portal?group=12"), "/portal?group=12");
  assert.equal(safeAuthReturnPath("https://attacker.com"), "/");
  assert.equal(safeAuthReturnPath("//attacker.com/path"), "/");
  assert.equal(safeAuthReturnPath("/\\attacker.com"), "/");
  assert.equal(safeAuthReturnPath("/sign-in"), "/");
  assert.equal(safeAuthReturnPath("/sign-out?return_to=/admin"), "/");
  assert.equal(safeAuthReturnPath("/sign-up?redirect_url=/portal"), "/");
});

test("the Vercel identity adapter cannot authenticate on client-supplied headers", () => {
  const code = readFileSync(new URL("../app/chatgpt-auth.ts", import.meta.url), "utf8");
  assert.doesNotMatch(code, /headers\(\)|request\.headers/);
  assert.match(code, /verifiedClerkIdentity/);
});


test("bootstrap owner requires exact provider subject rather than a matching email", () => {
  const identity = verifiedClerkIdentity("user_verified", user);
  assert.equal(isBootstrapOwner(identity, "user_verified"), true);
  assert.equal(isBootstrapOwner(identity, "owner@example.com"), false);
  assert.equal(isBootstrapOwner(identity, "user_else"), false);
  assert.equal(isBootstrapOwner(identity, undefined), false);
});
