'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';

export default function ErrorPage({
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
    <div className="public-site">
      <SiteHeader surface="paper" />
      <main id="main" className="px-legal">
        <header>
          <p>DJ YS / Something went wrong</p>
          <h1>The room hit a snag.</h1>
          <span>This page could not finish loading. Try again, or send your event details and we will pick it up from there.</span>
        </header>
        <div className="public-error-actions">
          <button className="button primary" type="button" onClick={() => reset()}>
            Try again
          </button>
          <Link className="nm-link" href="/booking">
            Check your date
          </Link>
          <Link className="nm-link" href="/">
            Home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
