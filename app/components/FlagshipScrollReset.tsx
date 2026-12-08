'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

export function FlagshipScrollReset() {
  const path = usePathname();
  const previous = useRef(path);
  useEffect(() => {
    const changed = previous.current !== path;
    previous.current = path;
    if (changed && !window.location.hash && !/^\/(admin|portal|proposal)(\/|$)/.test(path ?? '')) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [path]);
  return null;
}
