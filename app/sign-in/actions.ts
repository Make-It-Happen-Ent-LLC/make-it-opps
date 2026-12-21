"use server";

import { redirect } from "next/navigation";
import { getNeonAuth, neonAuthConfigured } from "@/lib/auth/server";
import { safeAuthReturnPath } from "@/lib/auth-redirect";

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
