'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[70vh] place-items-center bg-ink px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="display-lg mt-3 text-bone">We took a standing count</h1>
        <p className="mt-3 text-bone-400">An unexpected error occurred. Try again, or head back to the shop.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary btn-md">
            Try again
          </button>
          <Link href="/" className="btn-outline btn-md">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
