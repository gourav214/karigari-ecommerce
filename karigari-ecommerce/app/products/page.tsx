import Link from "next/link";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import SortSelect from "@/components/SortSelect";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "All Products",
  description: "Browse every handmade woolen toy, god idol dress, thali set and crochet accessory — all made to order in small batches.",
  path: "/products"
});

export const revalidate = 3600;

export default async function ProductsPage({
  searchParams
}: {
  searchParams: { category?: string; sort?: string };
}) {
  const supabase = createPublicSupabase();
  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");

  let query = supabase.from("products").select("*, categories(*)").eq("in_stock", true);
  if (searchParams.category) {
    const cat = (categories as Category[] | null)?.find((c) => c.slug === searchParams.category);
    if (cat) query = query.eq("category_id", cat.id);
  }

  switch (searchParams.sort) {
    case "price-asc":
      query = query.order("price", { ascending: true, nullsFirst: false });
      break;
    case "price-desc":
      query = query.order("price", { ascending: false, nullsFirst: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }
  const { data: products } = await query;

  const currentSort = searchParams.sort ?? "";
  const categoryQuery = searchParams.category ? `category=${searchParams.category}&` : "";

  return (
    <div className="container-page py-12 md:py-20">
      <h1 className="text-center">All Products</h1>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/products"
          className={`rounded-full border px-4 py-2 text-sm ${
            !searchParams.category ? "border-primary bg-primary text-white" : "border-border"
          }`}
        >
          All
        </Link>
        {(categories as Category[] | null)?.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.slug}`}
            className={`rounded-full border px-4 py-2 text-sm ${
              searchParams.category === cat.slug ? "border-primary bg-primary text-white" : "border-border"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <SortSelect currentSort={currentSort} categoryQuery={categoryQuery} />

      <div className="mt-10">
        <ProductGrid products={(products as Product[] | null) ?? []} />
      </div>
    </div>
  );
}
