import Script from 'next/script';
import { getRetellPreviewConfig } from '@/lib/retell-preview';

/**
 * Importable preview-only chat and voice widget.
 * Keep usage opt-in: Bot One may embed this after reviewing the separate PR.
 * Nothing runs without explicit preview toggle and appropriately scoped keys.
 */
export function RetellPreviewWidget() {
  const config = getRetellPreviewConfig(process.env);
  if (!config) return null;

  return (
    <Script
      id="djys-retell-preview-widget"
      src="https://dashboard.retellai.com/retell-widget-v2.js"
      type="module"
      strategy="afterInteractive"
      data-public-key={config.chat?.publicKey}
      data-agent-id={config.chat?.agentId}
      data-voice-public-key={config.voice?.publicKey}
      data-voice-agent-id={config.voice?.agentId}
      data-title="DJ YS Concierge"
      data-bot-name="DJ YS Concierge"
      data-fab-text="Ask about your event"
      data-show-ai-popup="false"
      data-auto-open="false"
    />
  );
}
