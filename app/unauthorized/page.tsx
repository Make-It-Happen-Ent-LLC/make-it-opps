import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Restricted access', robots: { index: false, follow: false, nocache: true } };

import Link from 'next/link';

export default function UnauthorizedPage() {
  return <main className="access-page"><div><span>DJ YS PRIVATE SYSTEM</span><h1>Access is restricted.</h1><p>This account doesn’t have access to the private workspace. If you expected access, ask the DJ YS team to check the email on your invitation.</p><Link className="button primary" href="/">Return to the public site</Link></div></main>;
}
