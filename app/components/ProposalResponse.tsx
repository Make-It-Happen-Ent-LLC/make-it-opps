'use client';

import { CheckCircle2, CircleAlert } from 'lucide-react';
import { useState } from 'react';

export function ProposalResponse({ token, currentStatus }: { token: string; currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus);
  const [message, setMessage] = useState('');
  const [messageKind, setMessageKind] = useState<'success' | 'error'>('success');
  const [working, setWorking] = useState(false);
  const respond = async (action: 'accept' | 'decline') => {
    setWorking(true); setMessage(''); setMessageKind('success');
    try {
      const response = await fetch('/api/proposals/respond', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, action }) });
      const data = await response.json() as { status?: string; message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? 'Proposal response failed.');
      setStatus(data.status ?? (action === 'accept' ? 'accepted' : 'declined'));
      setMessage(data.message ?? 'Response saved.');
    } catch (error) { setMessageKind('error'); setMessage(error instanceof Error ? error.message : 'Proposal response failed.'); }
    finally { setWorking(false); }
  };
  if (['accepted', 'declined', 'expired'].includes(status)) return <div className={`proposal-response-state state-${status}`} role="status">{status === 'accepted' ? <CheckCircle2 aria-hidden="true" /> : <CircleAlert aria-hidden="true" />}<strong>{status === 'accepted' ? 'Proposal accepted' : status === 'declined' ? 'Proposal declined' : 'Proposal expired'}</strong><p>{message || (status === 'accepted' ? 'The DJ YS team will move the booking into the contract and deposit workflow.' : 'Contact the DJ YS team with any questions.')}</p></div>;
  return <div className="proposal-response"><p>Accepting confirms this proposal version and moves the event toward contract and deposit. It does not bypass the signed agreement.</p>{message ? <div className="form-error" role={messageKind === 'error' ? 'alert' : 'status'}><CircleAlert aria-hidden="true" />{message}</div> : null}<div><button className="button secondary" type="button" disabled={working} onClick={() => void respond('decline')}>Decline</button><button className="button primary" type="button" disabled={working} onClick={() => void respond('accept')}>{working ? 'Saving…' : 'Accept proposal'}</button></div></div>;
}
