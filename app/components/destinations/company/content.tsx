import { IdentityRoute, identityMetadata } from '@/app/components/IdentityPages';
export const dynamic = 'force-dynamic';
export const metadata = { ...identityMetadata('make-it-happen'), robots: { index: false, follow: false } };
export default function Page() {

  return <IdentityRoute page="make-it-happen" />;
}
