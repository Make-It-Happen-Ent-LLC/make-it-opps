"use client";

import { useClerk } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { safeAuthReturnPath } from "@/lib/auth-redirect";

export function SignOutOnArrival() {
  const clerk = useClerk();
  const params = useSearchParams();
  const returnPath = safeAuthReturnPath(params.get("return_to") ?? "/");

  useEffect(() => {
    void clerk.signOut({ redirectUrl: returnPath });
  }, [clerk, returnPath]);

  return <p>Signing out…</p>;
}
