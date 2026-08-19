import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/lib/context/CartContext";
import { WishlistProvider } from "@/lib/context/WishlistContext";
import { ToastProvider } from "@/lib/context/ToastContext";
import { organizationSchema, websiteSchema } from "@/lib/seo/schema";
import { SITE_URL, SITE_NAME } from "@/lib/constants/site";
import { fontVariables } from "./fonts";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Category } from "@/types";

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

export const revalidate = 3600; // categories change rarely — cache the nav/footer query

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = createPublicSupabase();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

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
        <ToastProvider>
          <CartProvider>
            <WishlistProvider>
              <Navbar categories={(categories as Category[] | null) ?? []} />
              <main id="main">{children}</main>
              <Footer categories={(categories as Category[] | null) ?? []} />
              <WhatsAppButton />
              <CartDrawer />
            </WishlistProvider>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
