import { ClerkProvider } from '@clerk/nextjs';
import type { ReactNode } from 'react';

/** Session refresh and account UI stay on authenticated/account surfaces. */
export default function AccountSurfaceLayout({ children }: { children: ReactNode }) {
  return <ClerkProvider>{children}</ClerkProvider>;
}
