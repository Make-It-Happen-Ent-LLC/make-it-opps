"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resendEmailCode, verifyEmailCode } from "@/app/verify-email/actions";

export function VerifyEmailForm({ email }: { email: string }) {
  const [verifyState, verifyAction, verifying] = useActionState(verifyEmailCode, null);
  const [resendState, resendAction, resending] = useActionState(resendEmailCode, null);

  return (
    <>
      <form action={verifyAction} className="djys-auth-form">
        <label htmlFor="verify-email">Email address</label>
        <input id="verify-email" name="email" type="email" autoComplete="email" required defaultValue={email} />
        <label htmlFor="verify-otp">Verification code</label>
        <input id="verify-otp" name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" required minLength={4} maxLength={12} />
        {verifyState?.error ? <p className="djys-auth-error" role="alert">{verifyState.error}</p> : null}
        <button type="submit" disabled={verifying}>{verifying ? "Verifying…" : "Verify email"}</button>
      </form>
      <form action={resendAction} className="djys-auth-form">
        <input type="hidden" name="email" value={email} />
        {resendState?.error ? <p className="djys-auth-error" role="alert">{resendState.error}</p> : null}
        {resendState?.sent ? <p role="status">A new verification code was sent.</p> : null}
        <button type="submit" disabled={resending || !email}>{resending ? "Sending…" : "Send a new code"}</button>
      </form>
      <p className="djys-auth-switch">
        Already verified? <Link href="/sign-in">Sign in</Link>
      </p>
    </>
  );
}
