import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Returns Policy",
  description: "Return eligibility for made-to-order and ready-to-ship items from Karigari by Radha Rani.",
  path: "/returns"
});

export default function ReturnsPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Returns", path: "/returns" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />
      <div className="mx-auto max-w-2xl">
        <span className="eyebrow">Returns & Exchanges</span>
        <h1 className="mt-2">Returns Policy</h1>
        <div className="mt-8 space-y-6 text-ink-secondary">
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Made-to-order &amp; custom items</h2>
            <p className="mt-2">
              Because these pieces are hand-stitched specifically for you after you order —
              poshaks, custom thali sets, personalized designs — they cannot be returned or
              exchanged unless the item arrives damaged or materially different from what was
              confirmed with you on WhatsApp.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Ready-to-ship items</h2>
            <p className="mt-2">
              Ready-to-ship items can be returned within 7 days of delivery if unused, unwashed,
              and in their original condition. Message us on WhatsApp with your order number to
              start a return.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Damaged or incorrect items</h2>
            <p className="mt-2">
              If your order arrives damaged or isn&apos;t what you ordered, message us on
              WhatsApp with photos within 48 hours of delivery and we&apos;ll sort out a
              replacement or refund.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Refunds</h2>
            <p className="mt-2">
              Approved refunds are processed to your original payment method or via UPI, confirmed
              with you directly on WhatsApp.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
