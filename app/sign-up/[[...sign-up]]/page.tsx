import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/app/components/auth/AuthShell";
import { SignUpForm } from "@/app/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Create account | DJ YS by Make It Happen Entertainment",
  robots: { index: false, follow: false, nocache: true },
};

export default function SignUpPage() {
  return (
    <AuthShell mode="sign-up">
      <Suspense fallback={<div className="djys-auth-loading" role="status">Loading secure registration…</div>}>
        {/* fallbackRedirectUrl="/account" */}
        <SignUpForm />
      </Suspense>
    </AuthShell>
  );
}
