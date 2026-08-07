"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Wire to an error-tracking service (Sentry, etc.) in production.
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="text-4xl" aria-hidden="true">🌸</span>
      <h1 className="mt-4">Something went wrong</h1>
      <p className="mt-3 max-w-[50ch] text-ink-secondary">
        Sorry about that — please try again, or head back to the homepage. If this keeps
        happening, message us on WhatsApp and we&apos;ll sort it out.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button onClick={reset} className="btn btn-primary">Try Again</button>
        <Link href="/" className="btn btn-outline">Back to Home</Link>
      </div>
    </div>
  );
}
