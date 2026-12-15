import type { Metadata } from 'next';
import { CinemaHome } from './components/CinemaHome';
import { EveLauncher } from './components/eve/EveLauncher';
import { metadataForPage, publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = metadataForPage('', { title: '', description: '' });

export default function Home() {
  return <div className="public-site">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }} />
    <CinemaHome />
    <EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} />
  </div>;
}
