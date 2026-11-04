import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getChatGPTUser, chatGPTSignInPath, type ChatGPTUser } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { staffMembers } from "@/db/schema";

export type AdminUser = ChatGPTUser & { role: string };

function configuredAdminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean),
  );
}

export async function getAdminUser(): Promise<AdminUser | null> {
  const user = await getChatGPTUser();
  if (!user) return null;

  const normalizedEmail = user.email.toLowerCase();
  const envAdmins = configuredAdminEmails();
  if (envAdmins.has(normalizedEmail)) {
    try {
      const db = getDb();
      await db.insert(staffMembers).values({
        email: normalizedEmail,
        displayName: user.fullName || user.displayName || normalizedEmail,
        role: "owner",
        active: 1,
      }).onConflictDoUpdate({
        target: staffMembers.email,
        set: {
          displayName: user.fullName || user.displayName || normalizedEmail,
          role: "owner",
          active: 1,
          updatedAt: new Date().toISOString(),
        },
      });
    } catch {
      // The environment allowlist remains the emergency owner boundary; D1
      // availability is enforced separately by every data-bearing operation.
    }
    return { ...user, role: "owner" };
  }

  try {
    const db = getDb();
    const [staff] = await db
      .select()
      .from(staffMembers)
      .where(eq(staffMembers.email, normalizedEmail))
      .limit(1);
    if (staff?.active) return { ...user, role: staff.role };
  } catch {
    return null;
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
