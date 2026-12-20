"use server";

import { redirect } from "next/navigation";
import { getNeonAuth, neonAuthConfigured } from "@/lib/auth/server";

export async function signUpWithEmail(
  _prevState: { error: string } | null,
  formData: FormData,
): Promise<{ error: string } | null> {
  if (!neonAuthConfigured()) {
    return { error: "Neon Auth is not configured for this environment." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || !password) {
    return { error: "Name, email, and password are required." };
  }

  const { data, error } = await getNeonAuth().signUp.email({ email, name, password });
  if (error) {
    return { error: error.message || "Failed to create account." };
  }

  if (data?.user && data.user.emailVerified === false) {
    return { error: "Check your email to verify the account before signing in." };
  }

  redirect("/account");
}
