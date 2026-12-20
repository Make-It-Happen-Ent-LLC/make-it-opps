"use server";

import { redirect } from "next/navigation";
import { getNeonAuth, neonAuthConfigured } from "@/lib/auth/server";
import { safeAuthReturnPath } from "@/lib/auth-redirect";

export async function signOutAndReturn(returnTo: string) {
  if (neonAuthConfigured()) {
    try {
      await getNeonAuth().signOut();
    } catch {
      // Clear the local session path even if the upstream sign-out call fails.
    }
  }
  redirect(safeAuthReturnPath(returnTo));
}
