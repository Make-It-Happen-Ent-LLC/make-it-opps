import { redirect } from "next/navigation";
import { getChatGPTUser, chatGPTSignInPath, type ChatGPTUser } from "@/app/chatgpt-auth";
import { isBootstrapOwner } from "@/lib/auth-identity";

export type AdminUser = ChatGPTUser & { role: string };

export async function getAdminUser(): Promise<AdminUser | null> {
  const identity = await getChatGPTUser();
  if (!identity) return null;

  // New migration identities are bound to stable provider subjects, never to
  // user-controlled email headers. Staff role lookup remains disabled until
  // the new backend supplies a subject-bound membership table.
  if (isBootstrapOwner(identity, process.env.DJYS_BOOTSTRAP_OWNER_SUBJECT)) {
    return { ...identity, role: "owner" };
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
