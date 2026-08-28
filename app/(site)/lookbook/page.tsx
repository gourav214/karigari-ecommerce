import Link from "next/link";
import Image from "next/image";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Lookbook",
  description: "A gallery of Karigari by Radha Rani pieces in the wild — for inspiration and gifting ideas.",
  path: "/lookbook"
});

export const revalidate = 3600;

export default async function LookbookPage() {
  const supabase = createPublicSupabase();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("in_stock", true)
    .order("created_at", { ascending: false });

  const withImages = ((products as Product[] | null) ?? []).filter((p) => p.images.length > 0);

  return (
    <div className="container-page py-12 md:py-20">
      <div className="text-center">
        <span className="eyebrow justify-center">In the Wild</span>
        <h1 className="mt-4">Lookbook</h1>
        <p className="mx-auto mt-3 max-w-[60ch] text-ink-secondary">
          A closer look at the pieces — tap anything you love to see the product.
        </p>
      </div>

      {withImages.length === 0 ? (
        <p className="mt-16 text-center text-ink-secondary">
          Photos are on their way — check back soon, or browse the{" "}
          <Link href="/products" className="link-gold">
            full catalog
          </Link>{" "}
          in the meantime.
        </p>
      ) : (
        <div className="mt-10 columns-2 gap-4 sm:columns-3 lg:columns-4">
          {withImages.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group relative mb-4 block break-inside-avoid overflow-hidden rounded-[2px] border border-border bg-gradient-to-br from-surface-hover to-primary-50"
            >
              <Image
                src={product.images[0]!}
                alt={product.name}
                width={400}
                height={400}
                sizes="(max-width: 768px) 50vw, 25vw"
                className="w-full object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 translate-y-full bg-bg/90 p-3 text-sm font-medium transition-transform group-hover:translate-y-0 dark:bg-bg-dark/90">
                {product.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
