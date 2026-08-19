import Link from "next/link";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import PeacockMotif from "@/components/PeacockMotif";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { getRatingSummaries, attachRatings } from "@/lib/api/reviews";
import NewsletterForm from "@/components/NewsletterForm";
import Reveal from "@/components/Reveal";
import { Sparkles, Truck, Heart } from "lucide-react";

export const metadata = buildMetadata({
  title: "Handmade Woolen Toys, God Idol Dresses & Pooja Thalis",
  description:
    "Premium handmade woolen toys, Laddu Gopal & Radha Krishna idol dresses, pooja thali sets, crochet accessories & tote bags — crafted with devotion in India.",
  path: "/"
});

export const revalidate = 3600; // ISR: re-fetch from Supabase at most once an hour

export default async function HomePage() {
  const supabase = createPublicSupabase();

  const [{ data: categories }, { data: featured }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase
      .from("products")
      .select("*, categories(*)")
      .eq("is_featured", true)
      .limit(8)
  ]);

  const featuredProducts = (featured as Product[] | null) ?? [];
  const ratings = await getRatingSummaries(featuredProducts.map((p) => p.id));
  const featuredWithRatings = attachRatings(featuredProducts, ratings);

  return (
    <>
      <section className="border-b border-border px-6 py-16 md:py-24">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <span className="eyebrow mb-2">Handmade in India, since the first stitch</span>
            <h1 className="text-4xl leading-tight md:text-6xl">
              Handmade with Love,
              <br />
              Crafted with Devotion.
            </h1>
            <p className="mt-5 max-w-[46ch] text-lg text-ink-secondary">
              Woolen toys soft enough for a newborn&apos;s grip, silk poshaks fit for Laddu Gopal, and
              pooja thalis that carry a family&apos;s tradition forward.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/products" className="btn btn-primary">Explore Products</Link>
              <Link href="/custom-orders" className="btn btn-outline">Start a Custom Order</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles size={16} className="text-primary-dark" aria-hidden="true" /> 100% Handmade
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Heart size={16} className="text-primary-dark" aria-hidden="true" /> Made to Order
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck size={16} className="text-primary-dark" aria-hidden="true" /> Pan-India Shipping
              </span>
            </div>
          </Reveal>
          <Reveal delay={150} className="flex aspect-[4/5] items-center justify-center rounded-[2px] border border-border bg-gradient-to-br from-surface to-primary-50 p-12 shadow-none">
            <PeacockMotif className="h-full w-full max-w-sm" />
          </Reveal>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <h2 className="text-center">Shop by category</h2>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(categories as Category[] | null)?.map((cat, i) => (
            <Reveal key={cat.id} delay={i * 60}>
              <Link
                href={`/categories/${cat.slug}`}
                className="card-craft rounded-[2px] p-6 text-center"
              >
                <span className="mb-2 block text-3xl" aria-hidden="true">{cat.emoji}</span>
                <h3 className="text-lg">{cat.name}</h3>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 dark:bg-surface-dark md:py-24">
        <div className="container-page">
          <h2 className="text-center">Bestsellers &amp; new arrivals</h2>
          <div className="mt-10">
            <ProductGrid products={featuredWithRatings} />
          </div>
          <div className="mt-10 text-center">
            <Link href="/products" className="btn btn-outline">View all products</Link>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-page">
          <h2 className="text-center">Why Karigari by Radha Rani</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            <Reveal className="text-center">
              <Sparkles size={28} className="mx-auto text-primary-dark" aria-hidden="true" />
              <h3 className="mt-3 text-lg">100% Handmade</h3>
              <p className="mt-2 text-sm text-ink-secondary">
                Every piece is cut, dyed, and stitched by hand in small batches — never machine-knit.
              </p>
            </Reveal>
            <Reveal delay={100} className="text-center">
              <Heart size={28} className="mx-auto text-primary-dark" aria-hidden="true" />
              <h3 className="mt-3 text-lg">Made to Order</h3>
              <p className="mt-2 text-sm text-ink-secondary">
                Custom colors, sizes, and names stitched in — a quote back within 48 hours.
              </p>
            </Reveal>
            <Reveal delay={200} className="text-center">
              <Truck size={28} className="mx-auto text-primary-dark" aria-hidden="true" />
              <h3 className="mt-3 text-lg">Shipped Pan-India</h3>
              <p className="mt-2 text-sm text-ink-secondary">
                From our workshop to your door, with delivery timelines confirmed on WhatsApp.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-primary-50 py-16 dark:bg-surface-dark md:py-24">
        <div className="container-page text-center">
          <h2>Get new collections before they sell out</h2>
          <p className="mx-auto mt-2 max-w-[50ch] text-ink-secondary">
            Festival pieces are made in small batches — subscribers hear first.
          </p>
          <div className="mt-6">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
