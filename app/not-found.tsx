import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true }
};

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="text-4xl" aria-hidden="true">🧶</span>
      <h1 className="mt-4">Page Not Found</h1>
      <p className="mt-3 max-w-[50ch] text-ink-secondary">
        The page you&apos;re looking for might have been moved, sold out, or never existed. Let&apos;s
        get you back to something handmade.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn btn-primary">Back to Home</Link>
        <Link href="/products" className="btn btn-outline">Browse Products</Link>
      </div>
    </div>
  );
}
