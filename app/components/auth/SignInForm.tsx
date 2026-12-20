"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInWithEmail } from "@/app/sign-in/actions";

export function SignInForm({ returnTo }: { returnTo: string }) {
  const [state, formAction, pending] = useActionState(signInWithEmail, null);

  return (
    <form action={formAction} className="djys-auth-form">
      <input type="hidden" name="redirect_url" value={returnTo} />
      <label htmlFor="sign-in-email">Email address</label>
      <input id="sign-in-email" name="email" type="email" autoComplete="email" required />
      <label htmlFor="sign-in-password">Password</label>
      <input id="sign-in-password" name="password" type="password" autoComplete="current-password" required minLength={8} />
      {state?.error ? <p className="djys-auth-error" role="alert">{state.error}</p> : null}
      <button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      <p className="djys-auth-switch">
        New here? <Link href="/sign-up">Create an account</Link>
      </p>
    </form>
  );
}
