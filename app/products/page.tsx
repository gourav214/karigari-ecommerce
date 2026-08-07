import Link from "next/link";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import SortSelect from "@/components/SortSelect";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { getRatingSummaries, attachRatings } from "@/lib/api/reviews";

export const metadata = buildMetadata({
  title: "All Products",
  description: "Browse every handmade woolen toy, god idol dress, thali set and crochet accessory — all made to order in small batches.",
  path: "/products"
});

export const revalidate = 3600;

export default async function ProductsPage({
  searchParams
}: {
  searchParams: { category?: string; sort?: string; q?: string };
}) {
  const supabase = createPublicSupabase();
  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");

  let query = supabase.from("products").select("*, categories(*)").eq("in_stock", true);
  if (searchParams.category) {
    const cat = (categories as Category[] | null)?.find((c) => c.slug === searchParams.category);
    if (cat) query = query.eq("category_id", cat.id);
  }
  if (searchParams.q) {
    query = query.or(`name.ilike.%${searchParams.q}%,description.ilike.%${searchParams.q}%`);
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

  const productList = (products as Product[] | null) ?? [];
  const ratings = await getRatingSummaries(productList.map((p) => p.id));
  const productsWithRatings = attachRatings(productList, ratings);

  const currentSort = searchParams.sort ?? "";
  // Preserves whichever filters are already active when a new one is applied
  const carryParams = [
    searchParams.category ? `category=${searchParams.category}` : "",
    searchParams.q ? `q=${encodeURIComponent(searchParams.q)}` : ""
  ]
    .filter(Boolean)
    .join("&");
  const categoryQuery = carryParams ? `${carryParams}&` : "";

  return (
    <div className="container-page py-12 md:py-20">
      <h1 className="text-center">All Products</h1>

      {/* Search first, per UX review: users search before they filter/sort */}
      <form className="mx-auto mt-8 flex max-w-md gap-2" action="/products">
        <label className="sr-only" htmlFor="product-search">Search products</label>
        <input
          id="product-search"
          name="q"
          defaultValue={searchParams.q}
          placeholder="Search products…"
          className="w-full rounded-sm border border-border bg-bg px-3 py-2.5 dark:bg-bg-dark"
        />
        {searchParams.category && <input type="hidden" name="category" value={searchParams.category} />}
        {searchParams.sort && <input type="hidden" name="sort" value={searchParams.sort} />}
        <button type="submit" className="btn btn-outline">Search</button>
      </form>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={searchParams.q ? `/products?q=${encodeURIComponent(searchParams.q)}` : "/products"}
          className={`rounded-full border px-4 py-2 text-sm ${
            !searchParams.category ? "border-primary bg-primary text-white" : "border-border"
          }`}
        >
          All
        </Link>
        {(categories as Category[] | null)?.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.slug}${searchParams.q ? `&q=${encodeURIComponent(searchParams.q)}` : ""}`}
            className={`rounded-full border px-4 py-2 text-sm ${
              searchParams.category === cat.slug ? "border-primary bg-primary text-white" : "border-border"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <SortSelect currentSort={currentSort} categoryQuery={categoryQuery} />

      {searchParams.q && (
        <p className="mt-4 text-center text-sm text-ink-secondary">
          {productsWithRatings.length} result{productsWithRatings.length === 1 ? "" : "s"} for &ldquo;{searchParams.q}&rdquo;
        </p>
      )}

      <div className="mt-10">
        <ProductGrid products={productsWithRatings} />
      </div>
    </div>
  );
}
