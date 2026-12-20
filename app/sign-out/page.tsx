import { ClerkProvider } from "@clerk/nextjs";
import { Suspense } from "react";
import { SignOutOnArrival } from "./sign-out-on-arrival";

export default function SignOutPage() {
  return (
    <ClerkProvider>
      <Suspense fallback={<p>Signing out…</p>}>
        <SignOutOnArrival />
      </Suspense>
    </ClerkProvider>
  );
}
