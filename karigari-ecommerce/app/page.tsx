import Link from "next/link";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import PeacockMotif from "@/components/PeacockMotif";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";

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

  return (
    <>
      <section className="border-b border-border px-6 py-16 md:py-24">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="mb-2 block font-accent uppercase tracking-wide text-primary-dark">
              Handmade in India, since the first stitch
            </span>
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
          </div>
          <div className="flex aspect-[4/5] items-center justify-center rounded-xl bg-gradient-to-br from-surface to-primary-light p-12 shadow-xl">
            <PeacockMotif className="h-full w-full max-w-sm" />
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <h2 className="text-center">Shop by category</h2>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(categories as Category[] | null)?.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="rounded-md border border-border bg-surface p-6 text-center transition hover:-translate-y-1 hover:shadow-md dark:bg-surface-dark"
            >
              <span className="mb-2 block text-3xl" aria-hidden="true">{cat.emoji}</span>
              <h3 className="text-lg">{cat.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 dark:bg-surface-dark md:py-24">
        <div className="container-page">
          <h2 className="text-center">Bestsellers &amp; new arrivals</h2>
          <div className="mt-10">
            <ProductGrid products={(featured as Product[] | null) ?? []} />
          </div>
          <div className="mt-10 text-center">
            <Link href="/products" className="btn btn-outline">View all products</Link>
          </div>
        </div>
      </section>
    </>
  );
}
