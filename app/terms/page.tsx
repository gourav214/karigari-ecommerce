import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions",
  description: "Terms of use and ordering for Karigari by Radha Rani.",
  path: "/terms"
});

export default function TermsPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />
      <div className="mx-auto max-w-2xl">
        <span className="eyebrow">Legal</span>
        <h1 className="mt-2">Terms &amp; Conditions</h1>
        <div className="mt-8 space-y-6 text-ink-secondary">
          <p>Last updated: 2026</p>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Orders</h2>
            <p className="mt-2">
              Adding an item to your cart or submitting a custom-order request does not guarantee
              availability. Every order is confirmed with you directly on WhatsApp — pricing,
              timeline, and details are finalized at that point, not at checkout.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Pricing</h2>
            <p className="mt-2">
              Prices are listed in Indian Rupees (₹) and may change without notice. Made-to-order
              and custom pieces are priced individually and confirmed via quote before production
              begins.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Custom &amp; made-to-order pieces</h2>
            <p className="mt-2">
              Custom designs are made based on the details and references you provide. Minor
              natural variation in handmade items (color, texture, exact sizing) is expected and
              is part of what makes each piece handmade, not a defect.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Intellectual property</h2>
            <p className="mt-2">
              Product designs, photography, and site content belong to Karigari by Radha Rani and
              may not be reproduced or resold without permission.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Limitation of liability</h2>
            <p className="mt-2">
              We aren&apos;t liable for delays caused by circumstances outside our control,
              including courier delays. Our liability for any order is limited to the amount paid
              for that order.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Governing law</h2>
            <p className="mt-2">These terms are governed by the laws of India.</p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Contact</h2>
            <p className="mt-2">
              Questions about these terms can be sent via our{" "}
              <a href="/contact" className="text-primary-dark underline">Contact page</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
