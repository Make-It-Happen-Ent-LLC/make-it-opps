"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUpWithEmail } from "@/app/sign-up/actions";

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUpWithEmail, null);

  return (
    <form action={formAction} className="djys-auth-form">
      <label htmlFor="sign-up-name">Name</label>
      <input id="sign-up-name" name="name" type="text" autoComplete="name" required maxLength={160} />
      <label htmlFor="sign-up-email">Email address</label>
      <input id="sign-up-email" name="email" type="email" autoComplete="email" required />
      <label htmlFor="sign-up-password">Password</label>
      <input id="sign-up-password" name="password" type="password" autoComplete="new-password" required minLength={8} />
      {state?.error ? <p className="djys-auth-error" role="alert">{state.error}</p> : null}
      <button type="submit" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
      <p className="djys-auth-switch">
        Already have an account? <Link href="/sign-in">Sign in</Link>
      </p>
    </form>
  );
}
