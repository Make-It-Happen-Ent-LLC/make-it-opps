import type { Metadata } from 'next';
import Link from 'next/link';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { ProposalResponse } from '@/app/components/ProposalResponse';
import { getDb } from '@/db';
import { contacts, leads, packages, proposalItems, proposals } from '@/db/schema';
import { transitionProposal } from '@/lib/proposal-transition';
import { getNeonDb } from '@/db/neon';
import { loadNeonPublicProposal } from '@/lib/neon-proposals';

type Props = { params: Promise<{ token: string }> };

async function loadProposal(token: string) {
  if (process.env.DATABASE_URL) return loadNeonPublicProposal(getNeonDb(), token);
  try {
    const db = getDb();
    const [proposal] = await db.select().from(proposals).where(eq(proposals.publicToken, token)).limit(1);
    if (!proposal || proposal.status === 'draft') return null;
    const [lead] = proposal.leadId ? await db.select().from(leads).where(eq(leads.id, proposal.leadId)).limit(1) : [];
    const [contact] = lead?.contactId ? await db.select().from(contacts).where(eq(contacts.id, lead.contactId)).limit(1) : [];
    const [pkg] = proposal.packageId ? await db.select().from(packages).where(eq(packages.id, proposal.packageId)).limit(1) : [];
    const items = await db.select().from(proposalItems).where(eq(proposalItems.proposalId, proposal.id));
    const shouldExpire = Boolean(proposal.expiresAt && new Date(proposal.expiresAt) < new Date() && !['accepted', 'declined', 'expired'].includes(proposal.status));
    if (shouldExpire) {
      await transitionProposal({ ...proposal, from: ['sent', 'viewed'], to: 'expired' });
    } else if (proposal.status === 'sent') {
      await transitionProposal({ ...proposal, from: ['sent'], to: 'viewed' });
    }
    const [current] = await db.select().from(proposals).where(eq(proposals.id, proposal.id)).limit(1);
    const effectiveStatus = current?.status ?? proposal.status;
    return { proposal: { ...proposal, status: effectiveStatus }, lead, contact, pkg, items };
  } catch { return null; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params; const data = await loadProposal(token);
  return data ? { title: `Proposal #${data.proposal.id}`, robots: { index: false, follow: false, nocache: true } } : {};
}

export default async function ProposalPage({ params }: Props) {
  const { token } = await params;
  const data = await loadProposal(token);
  if (!data) notFound();
  const name = data.contact ? [data.contact.firstName, data.contact.lastName].filter(Boolean).join(' ') : `Client #${data.proposal.id}`;
  const expired = data.proposal.expiresAt ? new Date(data.proposal.expiresAt) < new Date() : false;
  const status = expired && !['accepted', 'declined'].includes(data.proposal.status) ? 'expired' : data.proposal.status;
  return <main className="proposal-public-page"><header><Link className="brand" href="/"><span>DJ</span><b>YS</b></Link><span>PRIVATE PROPOSAL · VERSION {data.proposal.version}</span></header><section className="proposal-public-hero"><small>PREPARED FOR</small><h1>{name}</h1><p>{data.lead?.eventType ?? 'Private event'} · {data.lead?.eventDate ?? 'Date pending'} · {data.lead?.venue ?? 'Venue pending'}</p></section><section className="proposal-public-body"><div><small>RECOMMENDED EXPERIENCE</small><h2>{data.pkg?.name ?? 'Custom DJ YS Experience'}</h2><p>{data.pkg?.description ?? 'A custom event scope prepared from the details reviewed with the DJ YS team.'}</p><div className="proposal-line-items">{data.items.length ? data.items.map((item) => <div key={item.id}><span><strong>{item.label}</strong><small>{item.description}</small></span><b>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.quantity * item.unitAmountCents / 100)}</b></div>) : <div><span><strong>Approved event scope</strong><small>Detailed inclusions are contained in this proposal version.</small></span><b>Included</b></div>}</div></div><aside><span>TOTAL</span><strong>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(data.proposal.totalAmountCents / 100)}</strong><p>{data.proposal.expiresAt ? `Expires ${new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago', timeZoneName: 'short' }).format(new Date(data.proposal.expiresAt))}` : 'Expiration set by the DJ YS team'}</p><ProposalResponse token={token} currentStatus={status} /></aside></section><footer><p>Commercial terms become final only through the accepted proposal version, signed contract, and required payment state.</p></footer></main>;
}
