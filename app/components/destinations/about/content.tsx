import { IdentityRoute, identityMetadata } from '@/app/components/IdentityPages';
export const dynamic = 'force-dynamic';
export const metadata = { ...identityMetadata('about'), robots: { index: false, follow: false } };
export default function Page() {

  return <IdentityRoute page="about" />;
}
