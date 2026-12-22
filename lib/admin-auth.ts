import { resolveNeonRuntimeEnv } from "./neon-runtime-env.ts";
import { redirect } from "next/navigation";
import { getChatGPTUser, chatGPTSignInPath, type ChatGPTUser } from "@/app/chatgpt-auth";
import { isBootstrapOwner } from "@/lib/auth-identity";
import { eq, and } from "drizzle-orm";
import { getNeonDb } from "@/db/neon";
import { staffMembers } from "@/db/neon-schema";

export type AdminUser = ChatGPTUser & { role: string };

export async function getAdminUser(): Promise<AdminUser | null> {
  const identity = await getChatGPTUser();
  if (!identity) return null;

  // Identities are bound to stable Neon Auth subjects, never to
  // user-controlled email headers. The owner must explicitly enroll a subject;
  // staff access additionally requires an active subject-and-email match.
  if (isBootstrapOwner(identity, process.env.DJYS_BOOTSTRAP_OWNER_SUBJECT)) {
    return { ...identity, role: "owner" };
  }
  // A verified subject is the binding authority. Never promote by email alone.
  if (resolveNeonRuntimeEnv().databaseUrl) {
    const [member] = await getNeonDb().select({
      role: staffMembers.role,
      email: staffMembers.email,
    }).from(staffMembers).where(and(
      eq(staffMembers.clerkUserId, identity.providerSubject),
      eq(staffMembers.active, 1),
    )).limit(1);
    if (member && member.email.toLowerCase() === identity.email) {
      return { ...identity, role: member.role };
    }
  }
  return null;
}

export async function requireAdminPage(returnTo: string): Promise<AdminUser> {
  const user = await getAdminUser();
  if (user) return user;

  const signedInUser = await getChatGPTUser();
  if (!signedInUser) redirect(chatGPTSignInPath(returnTo));
  redirect("/unauthorized");
}

export async function requireAdminApi(): Promise<AdminUser | Response> {
  const user = await getAdminUser();
  if (user) return user;
  return Response.json({ error: "Admin authorization required." }, { status: 401 });
}
