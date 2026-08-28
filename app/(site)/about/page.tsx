import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { buildMetadata } from "@/lib/seo/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Our Story",
  description:
    "How Karigari by Radha Rani started at a kitchen table with one crochet hook, and the handmade process behind every piece.",
  path: "/about"
});

const PROCESS_STEPS = [
  {
    title: "The idea",
    text: "Every piece starts as a sketch or a photo reference — a customer's request, a festival coming up, or a color combination that hasn't been tried yet."
  },
  {
    title: "The materials",
    text: "Skin-safe, hypoallergenic acrylic and cotton yarns for toys; pure silk, zari, and cotton for idol dresses and thali cloth. Nothing synthetic touches a newborn's gift."
  },
  {
    title: "The stitching",
    text: "Entirely by hand, in small batches — never machine-knit. A single poshak can take several hours; a full thali set, longer. This is why made-to-order pieces need 7–10 days."
  },
  {
    title: "The finishing",
    text: "Every piece is checked by hand before it ships — loose threads trimmed, seams reinforced, colors checked against the original reference."
  }
];

export default function AboutPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Our Story", path: "/about" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />

      <div className="mx-auto max-w-3xl text-center">
        <span className="eyebrow justify-center">Our Story</span>
        <h1 className="mt-4 font-heading text-4xl leading-[1.1] text-primary-dark sm:text-5xl">
          Every stitch carries a name, a prayer, or a memory
        </h1>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl gap-10 md:grid-cols-2 md:items-center">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src="/images/seed/studio-wide.jpg"
            alt="Craft studio table with teal, ivory and gold wool skeins in golden light"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-ink-secondary">
            Karigari by Radha Rani began at a kitchen table with a single crochet hook and a box
            of leftover wool. What started as toys made for a niece&apos;s baby shower grew, order
            by order, into poshaks stitched for home temples across the country and thali sets
            carried into wedding mandaps.
          </p>
          <blockquote className="mt-6 border-l-2 border-secondary pl-4 font-accent italic text-primary-dark">
            &ldquo;I don&apos;t just sell toys and dresses. I finish the stories people started
            telling me over WhatsApp.&rdquo;
          </blockquote>
          <p className="mt-2 text-sm font-medium text-ink-secondary">— Radha Rani, Founder</p>
          <p className="mt-6 text-ink-secondary">
            Every piece is still cut, dyed, and stitched by hand in small batches — never
            machine-knit, never rushed. If you&apos;ve messaged us on WhatsApp with a request,
            there&apos;s a good chance it became exactly this kind of piece.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-4xl">
        <p className="eyebrow text-center">The Process</p>
        <h2 className="mt-2 text-center font-heading text-3xl text-primary-dark">From idea to doorstep</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {PROCESS_STEPS.map((step, i) => (
            <div key={step.title} className="card-craft rounded-[2px] p-6">
              <span className="num text-sm font-semibold text-secondary-dark">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 text-lg">{step.title}</h3>
              <p className="mt-2 text-sm text-ink-secondary">{step.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-3xl rounded-[2px] border border-border bg-primary-50 p-8 text-center dark:bg-surface-dark">
        <h2 className="font-heading text-xl font-semibold text-primary-dark">Have a question before you order?</h2>
        <p className="mt-2 text-ink-secondary">
          We&apos;re one message away — ask about materials, sizing, or timelines directly.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link href="/contact" className="btn btn-outline">Contact Us</Link>
          <Link href="/custom-orders" className="btn btn-primary">Start a Custom Order</Link>
        </div>
      </div>
    </div>
  );
}
