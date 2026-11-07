'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { captureFirstTouch } from '@/lib/funnel-attribution';

const PUBLIC_FUNNEL_PATH = /^\/(?:$|site(?:\/|$)|events(?:\/|$)|weddings(?:\/|$)|corporate-events(?:\/|$)|private-parties(?:\/|$)|proms(?:\/|$)|booking(?:\/|$)|contact(?:\/|$))/;

/** Session-only campaign capture, including inbound links to buyer pages without a form. */
export function CampaignAttributionCapture() {
  const pathname = usePathname();
  const query = useSearchParams();

  useEffect(() => {
    if (!pathname || !PUBLIC_FUNNEL_PATH.test(pathname)) return;
    try {
      captureFirstTouch(query.toString(), window.sessionStorage);
    } catch {
      // Blocked storage must never block public booking or form submission.
    }
  }, [pathname, query]);

  return null;
}
