import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "What information Karigari by Radha Rani collects and how it's used.",
  path: "/privacy"
});

export default function PrivacyPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />
      <div className="mx-auto max-w-2xl">
        <span className="eyebrow">Privacy</span>
        <h1 className="mt-2">Privacy Policy</h1>
        <div className="mt-8 space-y-6 text-ink-secondary">
          <p>Last updated: 2026</p>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">What we collect</h2>
            <p className="mt-2">
              When you place an order, submit a custom-order request, contact us, or subscribe to
              our newsletter, we collect the information you provide — typically your name, email,
              phone number, and delivery address. Browsing your cart and wishlist uses an
              anonymous session identifier stored in your browser; we don&apos;t require an
              account or login to shop.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">How we use it</h2>
            <p className="mt-2">
              We use your information to process and confirm orders (primarily over WhatsApp), to
              respond to inquiries, and — only if you&apos;ve subscribed — to send updates about
              new collections. We don&apos;t sell or rent your information to third parties.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Where it&apos;s stored</h2>
            <p className="mt-2">
              Order, contact, and subscriber data is stored with our database provider, Supabase.
              We take reasonable technical measures to protect it, but no online system is
              completely immune to security risk.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">WhatsApp</h2>
            <p className="mt-2">
              Order confirmations and customer support happen over WhatsApp, which is operated by
              Meta and subject to WhatsApp&apos;s own privacy policy for message handling.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Your choices</h2>
            <p className="mt-2">
              You can unsubscribe from marketing emails at any time, and can request that we
              delete your contact information by messaging us on WhatsApp or emailing us directly.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Questions</h2>
            <p className="mt-2">
              Reach out via our <a href="/contact" className="text-primary-dark underline">Contact page</a> with
              any privacy questions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
