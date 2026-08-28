import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/lib/context/ToastContext";
import { organizationSchema, websiteSchema } from "@/lib/seo/schema";
import { SITE_URL, SITE_NAME } from "@/lib/constants/site";
import { fontVariables } from "./fonts";

// This is the TRUE root — shared by the storefront AND /admin. It only
// holds what both genuinely need: <html>/<body>, site-wide SEO defaults,
// and ToastProvider (admin's Products/Reviews tabs call useToast() too).
// Everything else that used to live here — Navbar, Footer, the cart/
// wishlist drawers and their providers — is storefront-only chrome, and
// now lives in app/(site)/layout.tsx instead, so /admin no longer
// inherits a customer-facing header and footer it has no use for.

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Karigari by Radha Rani 🌸 | Handmade Woolen Toys, God Idol Dresses & Pooja Thalis",
    template: "%s | Karigari by Radha Rani"
  },
  description:
    "Premium handmade woolen toys, god idol dresses, pooja thali sets, festival gifts and crochet accessories — crafted with devotion in India.",
  keywords: [
    "handmade woolen toys India",
    "crochet toys online",
    "god idol dresses",
    "Laddu Gopal dress",
    "pooja thali decoration",
    "handmade gifts India"
  ],
  icons: { icon: "/favicon/favicon.ico", apple: "/favicon/apple-touch-icon.png" },
  openGraph: {
    title: SITE_NAME,
    description: "Handmade with Love, Crafted with Devotion — premium handmade woolen toys, god idol dresses and pooja thalis, made in India.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: "Handmade with Love, Crafted with Devotion."
  },
  // Fill these in via env vars once you've registered with each tool — see
  // README §10 "Technical SEO — Complete Setup Checklist". Leaving them
  // unset just omits the meta tag, it won't break the build.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined
  }
};

export const viewport = {
  themeColor: "#004B49"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema()) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-[400] focus:bg-secondary focus:px-4 focus:py-2"
        >
          Skip to main content
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
