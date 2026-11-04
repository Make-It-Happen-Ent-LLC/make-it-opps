import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-auth";
import { hasStaffCapability } from "@/lib/authorization";
import { LiveInquiries } from "@/app/components/admin/LiveInquiries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "DJ YS — Live inquiries", robots: { index: false, follow: false, nocache: true } };

export default async function LiveInquiriesPage() {
  const user = await requireAdminPage("/admin/realtime");
  if (!hasStaffCapability(user.role, "snapshot.sales")) redirect("/unauthorized");
  return <LiveInquiries />;
}
