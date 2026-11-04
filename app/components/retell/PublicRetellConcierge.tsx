'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { PublicRetellConfig } from '@/lib/retell-public';

const WIDGET_SRC = 'https://dashboard.retellai.com/retell-widget-v2.js';

export function PublicRetellConcierge({ config }: { config: PublicRetellConfig | null }) {
  const [consented, setConsented] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const startConversation = () => {
    if (!config || !consented || document.getElementById('retell-widget')) return;
    const script = document.createElement('script');
    script.id = 'retell-widget';
    script.type = 'module';
    script.src = WIDGET_SRC;
    script.dataset.title = 'DJ YS Event Concierge';
    script.dataset.botName = 'DJ YS Concierge';
    script.dataset.fabText = 'Talk with DJ YS';
    script.dataset.color = '#101315';
    script.dataset.componentColor = '#d5ae72';
    script.dataset.showAiPopup = 'false';
    script.dataset.autoOpen = 'false';
    if (config.publicKey) script.dataset.publicKey = config.publicKey;
    if (config.chatAgentId) script.dataset.agentId = config.chatAgentId;
    if (config.voicePublicKey) script.dataset.voicePublicKey = config.voicePublicKey;
    if (config.voiceAgentId) script.dataset.voiceAgentId = config.voiceAgentId;
    script.addEventListener('error', () => setLoadError(true), { once: true });
    document.head.appendChild(script);
    setConsented(false);
  };

  if (!config) return (
    <section className="public-retell-unavailable" aria-labelledby="concierge-status">
      <h2 id="concierge-status">The AI concierge is not connected yet.</h2>
      <p>You can still send your event details directly. DJ YS will review your inquiry and follow up personally.</p>
      <Link href="/booking">Start an event inquiry</Link>
    </section>
  );

  return (
    <section className="public-retell" aria-labelledby="concierge-title">
      <h2 id="concierge-title">Talk with the DJ YS event concierge.</h2>
      <p>The assistant can help collect your event details. Your date is not reserved until DJ YS confirms it with you.</p>
      <p className="public-retell-notice">AI-generated responses may be inaccurate. Don’t share payment details or sensitive information. You can use the inquiry form for a direct response.</p>
      {!consented ? (
        <div className="public-retell-consent">
          <label><input type="checkbox" checked={consented} onChange={(event) => setConsented(event.currentTarget.checked)} /> I agree to start an AI-assisted conversation.</label>
          <button type="button" disabled={!consented} onClick={startConversation}>Start AI conversation</button>
        </div>
      ) : null}
      {loadError ? <p role="alert">The concierge did not load. <Link href="/booking">Send an event inquiry instead.</Link></p> : null}
      <p><Link href="/booking">Prefer the inquiry form?</Link> Read our <Link href="/privacy">privacy notice</Link>.</p>
    </section>
  );
}
