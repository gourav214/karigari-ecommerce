import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Shipping Policy",
  description: "Delivery timelines, shipping areas, and order tracking for Karigari by Radha Rani.",
  path: "/shipping"
});

export default function ShippingPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Shipping", path: "/shipping" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />
      <div className="mx-auto max-w-2xl">
        <span className="eyebrow">Delivery</span>
        <h1 className="mt-2">Shipping Policy</h1>
        <div className="mt-8 space-y-6 text-ink-secondary">
          <p>
            We currently ship pan-India. Every order is confirmed with you directly on WhatsApp,
            including the exact delivery timeline for your pincode, before it ships.
          </p>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Production time</h2>
            <p className="mt-2">
              Ready-to-ship items are dispatched within 1–2 business days of order confirmation.
              Made-to-order pieces (poshaks, custom thali sets, personalized items) are
              hand-stitched after you order and typically take 7–10 days before they ship — this
              is production time, separate from transit time.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Transit time</h2>
            <p className="mt-2">
              Once dispatched, delivery typically takes 3–7 business days depending on your
              location. You&apos;ll receive a tracking update on WhatsApp once your order ships.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Shipping charges</h2>
            <p className="mt-2">
              Shipping charges, if any, are confirmed with you on WhatsApp before your order is
              finalized — there are no hidden charges added after confirmation.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-primary-dark">Questions about your order</h2>
            <p className="mt-2">
              Message us on WhatsApp any time with your order details and we&apos;ll get you an
              update directly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
