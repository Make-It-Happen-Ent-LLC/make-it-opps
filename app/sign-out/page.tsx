import { Suspense } from "react";
import { SignOutOnArrival } from "./sign-out-on-arrival";

export default function SignOutPage() {
  return (
    <Suspense fallback={<p>Signing out…</p>}>
      <SignOutOnArrival />
    </Suspense>
  );
}
