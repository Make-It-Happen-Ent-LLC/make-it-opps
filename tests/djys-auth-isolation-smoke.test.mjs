import assert from "node:assert/strict";
import test from "node:test";
import { validateAuthSmokeConfig, runAuthIsolationSmoke } from "../scripts/djys-auth-isolation-smoke.mjs";

const base = {
  origin: "https://dj-ys-sites-migration-git-preview-team.vercel.app",
  expectedHostname: "dj-ys-sites-migration-git-preview-team.vercel.app",
  ownerCookie: "__session=owner_test_cookie",
  outsiderCookie: "__session=outsider_test_cookie",
  ownerSubject: "user_owner",
  outsiderSubject: "user_outsider",
  bypassToken: "bypass_test_token",
};

function fakeFetch(options = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), init });
    const role = init.headers.Cookie.includes("owner_test_cookie") ? "owner" : "outsider";
    const path = new URL(url).pathname;
    if (path === "/account") {
      const status = options.accountStatus?.[role] ?? 200;
      return new Response(
        status === 200
          ? "<h1>Account connected.</h1><p>Clerk user ID</p><code>" +
            (options.subject?.[role] ?? (role === "owner" ? "user_owner" : "user_outsider")) +
            "</code>"
          : "sign in",
        { status },
      );
    }
    return new Response("sensitive content intentionally not printed", {
      status: options.adminStatus?.[role] ?? (role === "owner" ? 200 : 403),
    });
  };
  return { fetchImpl, calls };
}

test("pins only an explicitly expected HTTPS Vercel preview hostname", () => {
  assert.equal(validateAuthSmokeConfig(base).origin, base.origin);
  for (const invalid of [
    { origin: "http://dj-ys-sites-migration-git-preview-team.vercel.app" },
    { origin: "https://dj-ys-sites-migration-git-preview-team.vercel.app.evil.test" },
    { origin: "https://dj-ys-sites-migration-git-preview-team.vercel.app/other" },
    { origin: "https://dj-ys-sites-migration-git-preview-team.vercel.app?x=1" },
    { expectedHostname: "other-project.vercel.app" },
  ]) {
    assert.throws(() => validateAuthSmokeConfig({ ...base, ...invalid }));
  }
});

test("requires two genuinely different Clerk sessions and subjects", () => {
  for (const invalid of [
    { ownerCookie: "" }, { outsiderCookie: "" },
    { ownerCookie: "not-a-clerk-session" },
    { ownerCookie: base.outsiderCookie },
    { outsiderSubject: base.ownerSubject },
    { ownerSubject: "" },
    { ownerCookie: "__session=abc\r\nx-secret: injected" },
  ]) {
    assert.throws(() => validateAuthSmokeConfig({ ...base, ...invalid }));
  }
});

test("checks both identities before GET-only owner/outsider admin isolation", async () => {
  const { fetchImpl, calls } = fakeFetch();
  const result = await runAuthIsolationSmoke(base, { fetchImpl });
  assert.deepEqual(result, {
    ok: true, checks: ["owner_identity", "outsider_identity", "owner_admin_access", "outsider_admin_denied"],
  });
  assert.equal(calls.length, 4);
  for (const call of calls) {
    assert.equal(call.init.method, "GET");
    assert.equal(call.init.redirect, "manual");
    assert.equal(call.init.headers["x-vercel-protection-bypass"], base.bypassToken);
    assert.equal(new URL(call.url).origin, base.origin);
    assert.equal(call.init.credentials, "omit");
  }
});

test("fails if Vercel authentication redirects either identity", async () => {
  const { fetchImpl } = fakeFetch({ accountStatus: { owner: 302 } });
  await assert.rejects(runAuthIsolationSmoke(base, { fetchImpl }), /owner_identity_failed/);
});

test("fails if Clerk account page does not prove the expected subject", async () => {
  const { fetchImpl } = fakeFetch({ subject: { outsider: "user_wrong" } });
  await assert.rejects(runAuthIsolationSmoke(base, { fetchImpl }), /outsider_identity_failed/);
});

test("rejects apparently public admin access by the outsider", async () => {
  const { fetchImpl } = fakeFetch({ adminStatus: { outsider: 200 } });
  await assert.rejects(runAuthIsolationSmoke(base, { fetchImpl }), /outsider_admin_not_denied/);
});

test("rejects owner backend 503 as non-working rather than passing isolation", async () => {
  const { fetchImpl } = fakeFetch({ adminStatus: { owner: 503 } });
  await assert.rejects(runAuthIsolationSmoke(base, { fetchImpl }), /owner_admin_unavailable/);
});

test("handles network exceptions without leaking cookies or bypass secrets", async () => {
  const fetchImpl = async () => { throw new Error("test leak: " + base.ownerCookie + " " + base.bypassToken); };
  await assert.rejects(
    runAuthIsolationSmoke(base, { fetchImpl }),
    (error) => error.message === "owner_identity_network_error" &&
      !error.message.includes(base.ownerCookie) && !error.message.includes(base.bypassToken),
  );
});

test("does not mistake Vercel deployment-protection 401 JSON for an application denial", async () => {
  const { fetchImpl } = fakeFetch();
  const protectedFetch = async (url, init) => {
    const response = await fetchImpl(url, init);
    if (new URL(url).pathname === "/api/admin/snapshot" &&
        init.headers.Cookie.includes("outsider_test_cookie")) {
      return Response.json({
        message: "Protected by Vercel Authentication",
        protection: { vercel_auth_enabled: true },
      }, { status: 401 });
    }
    return response;
  };
  await assert.rejects(
    runAuthIsolationSmoke(base, { fetchImpl: protectedFetch }),
    /vercel_deployment_protection_intercepted/,
  );
});

test("does not mistake Vercel deployment-protection 401 JSON for an owner backend failure", async () => {
  const { fetchImpl } = fakeFetch();
  const protectedFetch = async (url, init) => {
    const response = await fetchImpl(url, init);
    if (new URL(url).pathname === "/api/admin/snapshot" &&
        init.headers.Cookie.includes("owner_test_cookie")) {
      return Response.json({
        message: "Protected by Vercel Authentication",
        protection: { vercel_auth_enabled: true },
      }, { status: 401 });
    }
    return response;
  };
  await assert.rejects(
    runAuthIsolationSmoke(base, { fetchImpl: protectedFetch }),
    /vercel_deployment_protection_intercepted/,
  );
});
