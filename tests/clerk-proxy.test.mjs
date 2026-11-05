import assert from "node:assert/strict";
import test from "node:test";
import { createProxy, clerkKeysUsable } from "../lib/clerk-proxy.ts";

const matcher = (patterns) => {
  const res = patterns.map((p) => new RegExp(`^${p}$`));
  return (req) => res.some((r) => r.test(req.path));
};
const base = (over = {}) => ({
  env: {},
  createRouteMatcher: matcher,
  clerkMiddleware: (fn) => async (req) => { await fn({ protect: async () => { req.protected = true; } }, req); return "clerk"; },
  next: () => "next",
  unavailable: () => "503",
  ...over,
});
const goodEnv = { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_live_abcdefghij", CLERK_SECRET_KEY: "sk_live_abcdefghij" };

test("public / passes through with no Clerk keys", async () => {
  assert.equal(await createProxy(base())({ path: "/" }), "next");
});
test("protected routes fail closed with no keys", async () => {
  assert.equal(await createProxy(base())({ path: "/admin/x" }), "503");
  assert.equal(await createProxy(base())({ path: "/portal" }), "503");
});
test("malformed keys are treated as unconfigured", () => {
  assert.equal(clerkKeysUsable({ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "x", CLERK_SECRET_KEY: "y" }), false);
  assert.equal(clerkKeysUsable(goodEnv), true);
});
test("public route does not call auth.protect; admin does", async () => {
  const p = createProxy(base({ env: goodEnv }));
  const pub = { path: "/" }; await p(pub); assert.equal(pub.protected, undefined);
  const adm = { path: "/admin/leads" }; await p(adm); assert.equal(adm.protected, true);
});
test("Clerk throwing on a public route fails open, not on admin", async () => {
  const boom = base({ env: goodEnv, clerkMiddleware: () => async () => { throw new Error("handshake"); } });
  const p = createProxy(boom);
  assert.equal(await p({ path: "/" }), "next");
  await assert.rejects(() => p({ path: "/admin" }));
});
