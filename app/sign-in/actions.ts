"use server";

import { redirect } from "next/navigation";
import { getNeonAuth, neonAuthConfigured } from "@/lib/auth/server";
import { safeAuthReturnPath } from "@/lib/auth-redirect";
import { alternativeAuthCallback } from "@/lib/alternative-auth";

export async function signInWithEmail(
  _prevState: { error: string } | null,
  formData: FormData,
): Promise<{ error: string } | null> {
  if (!neonAuthConfigured()) {
    return { error: "Neon Auth is not configured for this environment." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const returnTo = safeAuthReturnPath(String(formData.get("redirect_url") ?? "/account"));

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const { error } = await getNeonAuth().signIn.email({ email, password });
  if (error) {
    return { error: error.message || "Failed to sign in. Try again." };
  }

  redirect(returnTo === "/" ? "/account" : returnTo);
}

export async function requestMagicLink(
  _prevState: { error?: string; message?: string } | null,
  formData: FormData,
): Promise<{ error?: string; message?: string }> {
  if (!neonAuthConfigured()) {
    return { error: "Secure sign-in is currently unavailable." };
  }

  const email = String(formData.get("email") ?? "").trim();
  if (!email || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }
  const callbackURL = alternativeAuthCallback(String(formData.get("redirect_url") ?? "/account"));
  try {
    const { error } = await getNeonAuth().signIn.magicLink({ email, callbackURL });
    // Do not disclose whether an account exists. Provider-level throttles and
    // unavailable services are reported without relaying raw provider errors.
    if (error && (error.status === 429 || (typeof error.status === "number" && error.status >= 500))) {
      return { error: "Unable to request a sign-in link right now. Try again shortly." };
    }
    return { message: "If an eligible account exists, check your inbox for a secure sign-in link. The link expires in five minutes." };
  } catch {
    return { error: "Unable to request a sign-in link right now. Try again shortly." };
  }
}
