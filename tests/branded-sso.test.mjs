import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read = (p) => readFileSync(new URL(p, import.meta.url),"utf8");

test("both Clerk flows use one branded DJ YS / MIHENT shell without changing sign-in identity", () => {
  const signIn = read("../app/sign-in/[[...sign-in]]/page.tsx");
  const signUp = read("../app/sign-up/[[...sign-up]]/page.tsx");
  const shell = read("../app/components/auth/AuthShell.tsx");
  for(const source of [signIn,signUp]) {
    assert.match(source, /AuthShell/);
    assert.match(source, /fallbackRedirectUrl="\/account"/);
    assert.match(source, /appearance=\{djysClerkAppearance\}/);
    assert.match(source, /Suspense/);
  }
  assert.match(signIn, /<SignIn\s/);
  assert.match(signUp, /<SignUp\s/);
  assert.match(shell, /Make It Happen Entertainment/);
  assert.match(shell, /DJ YS/);
  assert.match(shell, /href="\/"/);
  assert.match(shell, /children/);
});

test("branding stays local to auth pages and Google SSO remains delegated to Clerk config", () => {
  const appearance = read("../app/components/auth/clerk-appearance.ts");
  assert.match(appearance, /colorPrimary/);
  assert.match(appearance, /socialButtonsBlockButton/);
  assert.doesNotMatch(appearance, /oauth_google|authenticateWithRedirect|signIn\.authenticateWithRedirect/);
  assert.doesNotMatch(appearance, /CLERK_SECRET_KEY/);
  const shell = read("../app/components/auth/AuthShell.tsx");
  assert.doesNotMatch(shell, /login\.makeithappenentllc\.com|auth\.makeithappenentllc\.com/);
  const css = read("../app/auth-brand.css");
  assert.match(css, /@media\s*\(max-width:\s*650px\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(read("../app/layout.tsx"), /auth-brand\.css/);
});

test("short /login alias redirects to the existing Clerk sign-in", () => {
  const source = read("../app/login/page.tsx");
  assert.match(source,/redirect\("\/sign-in"\)/);
});

test("Branded sign-in suppresses generic initial Clerk application title but retains verification headers", () => {
  const css = read("../app/auth-brand.css");
  assert.match(css, /data-localization-key="signIn\.start\.title"/);
  assert.match(css, /data-localization-key="signUp\.start\.title"/);
  assert.doesNotMatch(css, /\.cl-header\s*\{\s*display:\s*none/);
});
