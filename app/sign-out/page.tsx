import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignOutOnArrival } from "./sign-out-on-arrival";

export default function SignOutPage() {
  // Without Clerk configured there is no session to end; useClerk() would throw outside a provider.
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/");
  return (
    <Suspense fallback={<p>Signing out…</p>}>
      <SignOutOnArrival />
    </Suspense>
  );
}
