"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signInWithEmail, requestMagicLink } from "@/app/sign-in/actions";
import { alternativeAuthCallback } from "@/lib/alternative-auth";
import { authClient } from "@/lib/auth/client";

export function SignInForm({ returnTo }: { returnTo: string }) {
  const [state, formAction, pending] = useActionState(signInWithEmail, null);
  const [magicState, magicLinkAction, magicPending] = useActionState(requestMagicLink, null);
  const [googlePending, setGooglePending] = useState(false);
  const [googleError, setGoogleError] = useState("");
  const callbackURL = alternativeAuthCallback(returnTo);
  const busy = pending || magicPending || googlePending;

  async function signInWithGoogle() {
    setGoogleError("");
    setGooglePending(true);
    try {
      const { error } = await authClient.signIn.social({ provider: "google", callbackURL });
      if (error) setGoogleError("Google sign-in couldn't start. Please try again.");
    } catch {
      setGoogleError("Google sign-in couldn't start. Please try again.");
    } finally {
      setGooglePending(false);
    }
  }

  return (
    <div className="djys-auth-methods">
      <div className="djys-auth-form djys-auth-alt-form">
        <button className="djys-auth-secondary" type="button" onClick={signInWithGoogle} disabled={busy}>
          {googlePending ? "Connecting to Google…" : "Continue with Google"}
        </button>
        {googleError ? <p className="djys-auth-error" role="alert">{googleError}</p> : null}
      </div>
      <div className="djys-auth-divider"><span>or sign in with email</span></div>
      <form action={formAction} className="djys-auth-form">
        <input type="hidden" name="redirect_url" value={returnTo} />
        <label htmlFor="sign-in-email">Email address</label>
        <input id="sign-in-email" name="email" type="email" autoComplete="email" required />
        <label htmlFor="sign-in-password">Password</label>
        <input id="sign-in-password" name="password" type="password" autoComplete="current-password" required minLength={8} />
        {state?.error ? <p className="djys-auth-error" role="alert">{state.error}</p> : null}
        <button type="submit" disabled={busy}>{pending ? "Signing in…" : "Sign in"}</button>
      </form>
      <div className="djys-auth-divider"><span>or use a secure email link</span></div>
      <form action={magicLinkAction} className="djys-auth-form djys-auth-alt-form">
        <input type="hidden" name="redirect_url" value={callbackURL} />
        <label htmlFor="magic-link-email">Email address for a sign-in link</label>
        <input id="magic-link-email" name="email" type="email" autoComplete="email" maxLength={200} required />
        <button className="djys-auth-secondary" type="submit" disabled={busy}>
          {magicPending ? "Requesting link…" : "Send sign-in link"}
        </button>
        {magicState?.error ? <p className="djys-auth-error" role="alert">{magicState.error}</p> : null}
        {magicState?.message ? <p className="djys-auth-status" role="status">{magicState.message}</p> : null}
      </form>
      <p className="djys-auth-switch">
        New here? <Link href="/sign-up">Create an account</Link>
      </p>
    </div>
  );
}
