import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { faqSchema } from "@/lib/seo/schema";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Frequently Asked Questions",
  description: "Answers on made-to-order timelines, custom designs, materials, returns, and how to place an order.",
  path: "/faqs"
});

const FAQS = [
  {
    question: "How long does a made-to-order piece take?",
    answer:
      "Every made-to-order piece is hand-crafted after you order, so please allow 7 to 10 days for production before it ships."
  },
  {
    question: "Can I get a fully custom design?",
    answer:
      "Yes — share your idea through the Custom Orders form or WhatsApp, and you'll receive a quote within 48 hours."
  },
  {
    question: "What materials are used?",
    answer:
      "We use soft, skin-safe acrylic and cotton yarns for toys, and pure silk, zari, and cotton for idol dresses and thali cloth."
  },
  {
    question: "Can I return a made-to-order or festival item?",
    answer:
      "Because these pieces are made specifically for you, made-to-order and festival items cannot be returned. Ready-to-ship items follow our standard return window."
  },
  {
    question: "How do I place an order?",
    answer:
      "WhatsApp is our primary ordering channel — tap the WhatsApp button on any page and we'll confirm details, pricing, and timeline with you directly. You can also add fixed-price items to the cart and check out, which also ends with a WhatsApp confirmation."
  },
  {
    question: "Do you ship pan-India?",
    answer:
      "Yes. Delivery timelines depend on your location and are confirmed with you directly on WhatsApp after an order is placed."
  }
] as const;

export default function FAQsPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "FAQs", path: "/faqs" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(FAQS.map((f) => ({ question: f.question, answer: f.answer })))) }}
      />
      <Breadcrumbs items={breadcrumbItems} />

      <div className="mx-auto max-w-2xl">
        <span className="eyebrow justify-center">Need to Know</span>
        <h1 className="mt-4 text-center">Frequently Asked Questions</h1>
        <div className="mt-10">
          {FAQS.map((faq) => (
            <details key={faq.question} className="border-b border-border py-5">
              <summary className="cursor-pointer list-none font-heading text-lg font-semibold marker:content-none">
                {faq.question}
              </summary>
              <p className="mt-3 text-ink-secondary">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
