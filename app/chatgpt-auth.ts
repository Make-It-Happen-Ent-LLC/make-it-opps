import { redirect } from "next/navigation";
import { verifiedNeonIdentity, type VerifiedIdentity } from "@/lib/auth-identity";
import { safeAuthReturnPath } from "@/lib/auth-redirect";
import { getNeonAuth, neonAuthConfigured } from "@/lib/auth/server";

/**
 * Compatibility API for existing page/route imports.
 * This no longer reads untrusted Sites identity headers on Vercel.
 */
export type ChatGPTUser = VerifiedIdentity;

export async function getChatGPTUser(): Promise<ChatGPTUser | null> {
  // Do not permit an unauthenticated fallback while Neon Auth is unconfigured.
  if (!neonAuthConfigured()) {
    return null;
  }

  try {
    const { data: session } = await getNeonAuth().getSession();
    const user = session?.user;
    if (!user?.id) return null;
    return verifiedNeonIdentity(user.id, {
      id: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
      name: user.name,
    });
  } catch {
    // If session verification or provider lookup fails, access is denied.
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
