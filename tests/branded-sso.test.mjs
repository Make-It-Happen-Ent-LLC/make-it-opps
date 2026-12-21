import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read = (p) => readFileSync(new URL(p, import.meta.url),"utf8");

test("both Neon Auth flows use one branded DJ YS / MIHENT shell", () => {
  const signIn = read("../app/sign-in/[[...sign-in]]/page.tsx");
  const signUp = read("../app/sign-up/[[...sign-up]]/page.tsx");
  const shell = read("../app/components/auth/AuthShell.tsx");
  for (const source of [signIn, signUp]) {
    assert.match(source, /AuthShell/);
    assert.match(source, /fallbackRedirectUrl="\/account"/);
    assert.match(source, /Suspense/);
    assert.doesNotMatch(source, /@clerk\/nextjs/);
  }
  assert.match(signIn, /SignInForm/);
  assert.match(signUp, /SignUpForm/);
  assert.match(shell, /Make It Happen Entertainment/);
  assert.match(shell, /DJ YS/);
  assert.match(shell, /href="\/"/);
  assert.match(shell, /children/);
  assert.match(shell, /Neon Auth/);
});

test("branding stays local to auth pages and secrets stay out of the auth shell", () => {
  const shell = read("../app/components/auth/AuthShell.tsx");
  assert.doesNotMatch(shell, /login\.makeithappenentllc\.com|auth\.makeithappenentllc\.com/);
  assert.doesNotMatch(shell, /CLERK_SECRET_KEY|NEON_AUTH_COOKIE_SECRET/);
  const css = read("../app/auth-brand.css");
  assert.match(css, /@media\s*\(max-width:\s*650px\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(read("../app/layout.tsx"), /auth-brand\.css/);
  assert.doesNotMatch(read("../app/layout.tsx"), /ClerkProvider/);
});

test("short /login alias redirects to the Neon Auth sign-in", () => {
  const source = read("../app/login/page.tsx");
  assert.match(source,/redirect\("\/sign-in"\)/);
});
