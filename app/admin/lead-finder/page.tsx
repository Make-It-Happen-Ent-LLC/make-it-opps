import Link from "next/link";
import { requireAdminPage } from "@/lib/admin-auth";
import { hasStaffCapability } from "@/lib/authorization";
import { LeadFinder } from "./lead-finder";

export const dynamic = "force-dynamic";

export default async function LeadFinderPage() {
  const user = await requireAdminPage("/admin/lead-finder");
  return <main className="djys-workspace"><div className="djys-workspace-shell" style={{ maxWidth: 1100 }}>
    <header className="djys-workspace-nav">
      <Link href="/admin" className="djys-workspace-wordmark"><strong>DJ <span>YS</span></strong><small>Operations</small></Link>
      <Link href="/admin">Command Center</Link>
    </header>
    <section className="djys-workspace-hero">
      <p className="djys-workspace-kicker">Sales / Research</p>
      <h1 className="djys-workspace-title">Lead finder</h1>
      <p className="djys-workspace-lead">Find the signals that matter, verify the opportunity, and make every introduction count.</p>
    </section>
    {hasStaffCapability(user.role, "snapshot.sales") ? <LeadFinder /> : <p>Sales access is required.</p>}
  </div></main>;
}
