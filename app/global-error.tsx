"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production, wire this to an error-tracking service (e.g. Sentry).
    // Kept as a comment rather than a console.error so nothing logs to the
    // browser console by default — see README for adding real monitoring.
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <span className="text-4xl" aria-hidden="true">🌸</span>
          <h1 className="mt-4 font-heading text-3xl font-bold">Something went wrong</h1>
          <p className="mt-3 max-w-[50ch] text-gray-600">
            Sorry about that — please try again, or head back to the homepage. If this keeps
            happening, message us on WhatsApp and we&apos;ll sort it out.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              onClick={reset}
              className="inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-[2px] bg-[#004B49] px-6 font-medium text-white"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-[2px] border border-gray-300 px-6 font-medium"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
