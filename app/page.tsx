import Link from "next/link";
import Image from "next/image";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { getRatingSummaries, attachRatings } from "@/lib/api/reviews";
import NewsletterForm from "@/components/NewsletterForm";
import Reveal from "@/components/Reveal";
import { StitchDivider, StitchRule, StitchUnderline } from "@/components/craft/Stitch";
import VideoShowcase from "@/components/VideoShowcase";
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

  const [{ data: categories }, { data: featured }, { data: stockProducts }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase
      .from("products")
      .select("*, categories(*)")
      .eq("is_featured", true)
      .limit(8),
    supabase.from("products").select("category_id").eq("in_stock", true)
  ]);

  const countByCategory = new Map<string, number>();
  for (const p of (stockProducts as { category_id: string | null }[] | null) ?? []) {
    if (!p.category_id) continue;
    countByCategory.set(p.category_id, (countByCategory.get(p.category_id) ?? 0) + 1);
  }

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
            <div className="mt-6 w-40">
              <StitchRule />
            </div>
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
          <Reveal delay={150} className="relative">
            <div className="absolute -left-4 -top-4 hidden h-full w-full border border-secondary/40 lg:block" />
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <Image
                src="/images/seed/hero-artisan.jpg"
                alt="Artisan hand-crocheting a cream woolen toy in a warm studio"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                className="object-cover"
              />
            </div>
            <div className="relative -mt-px border border-t-0 border-border bg-surface px-6 py-5 dark:bg-surface-dark">
              <p className="font-heading text-lg text-primary-dark">Seema, master karigar</p>
              <p className="mt-1 text-xs uppercase tracking-[0.1em] text-ink-secondary">
                Nineteen years at the hook
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <StitchDivider className="pt-10 md:pt-14" label="Our Collections" />

      <section className="container-page pb-16 pt-10 md:pb-24 md:pt-14">
        <h2 className="text-center">Shop by category</h2>
        <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {(categories as Category[] | null)?.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group bg-bg px-8 py-10 transition-colors hover:bg-surface dark:bg-bg-dark"
            >
              <span className="mb-3 block text-2xl" aria-hidden="true">{cat.emoji}</span>
              {countByCategory.get(cat.id) ? (
                <p className="num text-[11px] tracking-[0.18em] text-secondary-dark">
                  {countByCategory.get(cat.id)} piece{countByCategory.get(cat.id) === 1 ? "" : "s"}
                </p>
              ) : null}
              <h3 className="mt-2 font-heading text-xl font-semibold text-primary-dark">{cat.name}</h3>
              {cat.description && (
                <p className="mt-1 text-sm text-ink-secondary">{cat.description}</p>
              )}
              <span className="mt-5 inline-block text-[11px] uppercase tracking-[0.2em] text-ink-secondary transition-colors group-hover:text-primary-dark">
                Shop —
              </span>
              <span className="block max-w-[6rem]">
                <StitchUnderline />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <StitchDivider className="pt-10 md:pt-14" label="From Hook to Home" />

      <section className="container-page pb-16 pt-10 md:pb-24 md:pt-14">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow justify-center">Watch it come together</span>
          <h2 className="mt-2">Every piece, stitch by stitch</h2>
          <p className="mt-3 text-ink-secondary">
            From the first loop on the hook to the piece that leaves our studio — nothing here is
            machine-made.
          </p>
        </div>
        <div className="mt-10">
          <VideoShowcase
            src="/videos/crocheting-doll-dress.mp4"
            poster="/images/seed/crocheting-doll-dress-poster.jpg"
            eyebrow="Filmed in the studio"
            title="Crocheting a miniature doll dress"
            caption="Real footage from our workbench — no two pieces come out quite the same."
          />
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

      <StitchDivider className="pt-10 md:pt-14" label="Stitch by Stitch" />

      <section className="pb-16 pt-10 md:pb-24 md:pt-14">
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
