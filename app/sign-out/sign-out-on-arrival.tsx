"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { safeAuthReturnPath } from "@/lib/auth-redirect";
import { signOutAndReturn } from "./actions";

export function SignOutOnArrival() {
  const params = useSearchParams();
  const returnPath = safeAuthReturnPath(params.get("return_to") ?? "/");

  useEffect(() => {
    void signOutAndReturn(returnPath);
  }, [returnPath]);

  return <p>Signing out…</p>;
}
