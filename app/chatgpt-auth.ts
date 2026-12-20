import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { verifiedClerkIdentity, type VerifiedIdentity } from "@/lib/auth-identity";
import { safeAuthReturnPath } from "@/lib/auth-redirect";

/**
 * Compatibility API for existing page/route imports.
 * Only a verified Clerk subject and primary email establish identity.
 */
export type ChatGPTUser = VerifiedIdentity;

export async function getChatGPTUser(): Promise<ChatGPTUser | null> {
  // Do not permit an unauthenticated fallback while Clerk is unconfigured.
  if (!process.env.CLERK_SECRET_KEY || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return null;
  }

  try {
    const { userId } = await auth();
    if (!userId) return null;
    return verifiedClerkIdentity(userId, await currentUser());
  } catch {
    // If session verification/provider lookup fails, access is denied.
    return null;
  }
}

export async function requireChatGPTUser(returnTo: string): Promise<ChatGPTUser> {
  const user = await getChatGPTUser();
  if (user) return user;
  redirect(chatGPTSignInPath(returnTo));
}

export function chatGPTSignInPath(returnTo: string): string {
  return "/sign-in?redirect_url=" + encodeURIComponent(safeAuthReturnPath(returnTo));
}

export function chatGPTSignOutPath(returnTo = "/"): string {
  return "/sign-out?return_to=" + encodeURIComponent(safeAuthReturnPath(returnTo));
}
