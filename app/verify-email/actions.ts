"use server";

import { redirect } from "next/navigation";
import { getNeonAuth, neonAuthConfigured } from "@/lib/auth/server";

export async function verifyEmailCode(
  _prevState: { error: string } | null,
  formData: FormData,
): Promise<{ error: string } | null> {
  if (!neonAuthConfigured()) {
    return { error: "Neon Auth is not configured for this environment." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const otp = String(formData.get("otp") ?? "").trim();
  if (!email || !otp) return { error: "Enter the email address and the verification code." };

  const { error } = await getNeonAuth().emailOtp.verifyEmail({ email, otp });
  if (error) return { error: error.message || "That verification code was not accepted." };
  redirect("/account");
}

export async function resendEmailCode(
  _prevState: { error: string; sent?: boolean } | null,
  formData: FormData,
): Promise<{ error: string; sent?: boolean } | null> {
  if (!neonAuthConfigured()) {
    return { error: "Neon Auth is not configured for this environment." };
  }
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Enter the email address that received the code." };
  const { error } = await getNeonAuth().emailOtp.sendVerificationOtp({ email, type: "email-verification" });
  if (error) return { error: error.message || "The verification code could not be sent." };
  return { error: "", sent: true };
}
