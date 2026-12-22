import type { Metadata } from "next";
import { AuthShell } from "@/app/components/auth/AuthShell";
import { VerifyEmailForm } from "@/app/components/auth/VerifyEmailForm";

export const metadata: Metadata = {
  title: "Verify email | DJ YS by Make It Happen Entertainment",
  robots: { index: false, follow: false, nocache: true },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email.trim().slice(0, 200) : "";
  return (
    <AuthShell mode="verify-email">
      <VerifyEmailForm email={email} />
    </AuthShell>
  );
}
