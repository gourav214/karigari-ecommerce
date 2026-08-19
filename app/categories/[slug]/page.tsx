import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import Breadcrumbs from "@/components/Breadcrumbs";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema } from "@/lib/seo/schema";
import { getRatingSummaries, attachRatings } from "@/lib/api/reviews";

export const revalidate = 3600;

// Wrapped in cache() — called from both generateMetadata and the page
// component; without memoization that's two identical queries per request.
const getCategory = cache(async (slug: string): Promise<Category | null> => {
  const supabase = createPublicSupabase();
  const { data } = await supabase.from("categories").select("*").eq("slug", slug).single();
  return data as Category | null;
});

export async function generateStaticParams() {
  const supabase = createPublicSupabase();
  const { data } = await supabase.from("categories").select("slug");
  return (data ?? []).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const category = await getCategory(params.slug);
  if (!category) return {};
  return buildMetadata({
    title: category.name,
    description: category.description ?? `Shop handmade ${category.name} from Karigari by Radha Rani.`,
    path: `/categories/${category.slug}`
  });
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = await getCategory(params.slug);
  if (!category) notFound();

  const supabase = createPublicSupabase();
  const { data: products } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("category_id", category.id)
    .eq("in_stock", true);

  const productList = (products as Product[] | null) ?? [];
  const ratings = await getRatingSummaries(productList.map((p) => p.id));
  const productsWithRatings = attachRatings(productList, ratings);

  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: category.name, path: `/categories/${category.slug}` }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbItems)) }}
      />
      <Breadcrumbs items={breadcrumbItems} />
      <span className="eyebrow justify-center">Collection</span>
      <h1 className="mt-2 text-center">{category.name}</h1>
      {category.description && (
        <p className="mx-auto mt-3 max-w-[60ch] text-center text-ink-secondary">{category.description}</p>
      )}
      <div className="mt-10">
        <ProductGrid products={productsWithRatings} />
      </div>
    </div>
  );
}
