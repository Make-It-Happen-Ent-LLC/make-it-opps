import type { Metadata } from 'next';
import { MIHReferenceHome } from './components/MIHReferenceHome';
import { FunnelFrontDoor } from './components/FunnelFrontDoor';
import { EveLauncher } from './components/eve/EveLauncher';
import { isFunnelFrontDoorEnabled } from '@/lib/funnel-front-door';
import { isPublicRetellEnabled } from '@/lib/retell-public';
import { metadataForPage, publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';

export const metadata: Metadata = metadataForPage('', { title: '', description: '' });

export default function Home() {
  if (isFunnelFrontDoorEnabled(process.env)) return <FunnelFrontDoor conciergeEnabled={isPublicRetellEnabled(process.env)} />;
  return <div className="public-site mih-standard"><a className="skip-link" href="#main">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }} /><MIHReferenceHome showCredentialAssets={process.env.SHOW_CREDENTIAL_ASSETS === 'true' || (process.env.DEMO_MODE === 'true' && process.env.SHOW_CREDENTIAL_ASSETS !== 'false')} /><EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} /></div>;
}
