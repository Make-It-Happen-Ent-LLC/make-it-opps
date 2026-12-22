'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import './globals.css';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main id="main" className="px-legal" style={{ minHeight: '100vh', padding: '96px 24px' }}>
          <p>DJ YS / Something went wrong</p>
          <h1>The room hit a snag.</h1>
          <p>This page could not finish loading. Try again, or return home and send your event details.</p>
          <p>
            <button className="button primary" type="button" onClick={() => reset()}>
              Try again
            </button>
            {' '}
            <Link href="/">Home</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
