import Link from "next/link";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import SortSelect from "@/components/SortSelect";
import Breadcrumbs from "@/components/Breadcrumbs";
import FilterSheet from "@/components/FilterSheet";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { getRatingSummaries, attachRatings } from "@/lib/api/reviews";
import { sanitizeSearchTerm } from "@/lib/utils/sanitizeSearchTerm";

export const metadata = buildMetadata({
  title: "All Products",
  description:
    "Browse every handmade woolen toy, god idol dress, thali set and crochet accessory — all made to order in small batches.",
  path: "/products"
});

export const revalidate = 3600;

const PRICE_BANDS = [
  { id: "under-1000", label: "Under ₹1,000", min: 0, max: 999 },
  { id: "1000-2000", label: "₹1,000 – ₹2,000", min: 1000, max: 2000 },
  { id: "2000-3000", label: "₹2,000 – ₹3,000", min: 2001, max: 3000 },
  { id: "above-3000", label: "Above ₹3,000", min: 3001, max: null }
];

export default async function ProductsPage({
  searchParams
}: {
  searchParams: { category?: string; sort?: string; q?: string; price?: string };
}) {
  const supabase = createPublicSupabase();
  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");

  let query = supabase.from("products").select("*, categories(*)").eq("in_stock", true);

  const activeCategory = (categories as Category[] | null)?.find(
    (c) => c.slug === searchParams.category
  );
  if (activeCategory) query = query.eq("category_id", activeCategory.id);

  if (searchParams.q) {
    const q = sanitizeSearchTerm(searchParams.q);
    if (q) query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`);
  }

  const activeBand = PRICE_BANDS.find((b) => b.id === searchParams.price);
  if (activeBand) {
    query = query.gte("price", activeBand.min);
    if (activeBand.max !== null) query = query.lte("price", activeBand.max);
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
  const activeCount = (activeCategory ? 1 : 0) + (activeBand ? 1 : 0);

  // Preserves whichever other filters are active when a link is followed
  function hrefFor(overrides: { category?: string | null; price?: string | null }) {
    const params = new URLSearchParams();
    const category = overrides.category !== undefined ? overrides.category : searchParams.category;
    const price = overrides.price !== undefined ? overrides.price : searchParams.price;
    if (category) params.set("category", category);
    if (price) params.set("price", price);
    if (searchParams.q) params.set("q", searchParams.q);
    if (searchParams.sort) params.set("sort", searchParams.sort);
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  const filterBody = (
    <div className="space-y-9">
      <fieldset>
        <legend className="eyebrow">Collection</legend>
        <ul className="mt-4 space-y-1">
          <li>
            <Link
              href={hrefFor({ category: null })}
              className={`flex min-h-9 items-center text-sm ${
                !activeCategory ? "font-medium text-primary-dark" : "text-ink-secondary hover:text-primary-dark"
              }`}
            >
              All collections
            </Link>
          </li>
          {(categories as Category[] | null)?.map((cat) => (
            <li key={cat.id}>
              <Link
                href={hrefFor({ category: cat.slug })}
                className={`flex min-h-9 items-center text-sm ${
                  activeCategory?.slug === cat.slug
                    ? "font-medium text-primary-dark"
                    : "text-ink-secondary hover:text-primary-dark"
                }`}
              >
                {cat.name}
              </Link>
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset>
        <legend className="eyebrow">Price</legend>
        <ul className="mt-4 space-y-1">
          <li>
            <Link
              href={hrefFor({ price: null })}
              className={`flex min-h-9 items-center text-sm ${
                !activeBand ? "font-medium text-primary-dark" : "text-ink-secondary hover:text-primary-dark"
              }`}
            >
              Any price
            </Link>
          </li>
          {PRICE_BANDS.map((band) => (
            <li key={band.id}>
              <Link
                href={hrefFor({ price: band.id })}
                className={`flex min-h-9 items-center text-sm ${
                  activeBand?.id === band.id
                    ? "font-medium text-primary-dark"
                    : "text-ink-secondary hover:text-primary-dark"
                }`}
              >
                {band.label}
              </Link>
            </li>
          ))}
        </ul>
      </fieldset>

      {activeCount > 0 && (
        <Link href={hrefFor({ category: null, price: null })} className="link-gold text-xs">
          Clear all filters
        </Link>
      )}
    </div>
  );

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Shop", path: "/products" }]} />

      <span className="eyebrow">The Full Studio</span>
      <h1 className="mt-2">Everything we make, in one place</h1>
      <p className="mt-3 max-w-[60ch] text-ink-secondary">
        Every piece is made in small batches by hand — ready-to-ship items leave within a week,
        made-to-order pieces are cut to your measurements.
      </p>

      {/* Search first, per UX review: users search before they filter/sort */}
      <form className="mt-8 flex max-w-md gap-2" action="/products">
        <label className="sr-only" htmlFor="product-search">Search products</label>
        <input
          id="product-search"
          name="q"
          defaultValue={searchParams.q}
          placeholder="Search products…"
          className="input"
        />
        {searchParams.category && <input type="hidden" name="category" value={searchParams.category} />}
        {searchParams.price && <input type="hidden" name="price" value={searchParams.price} />}
        {searchParams.sort && <input type="hidden" name="sort" value={searchParams.sort} />}
        <button type="submit" className="btn btn-outline shrink-0">Search</button>
      </form>

      <div className="mt-12 flex gap-12">
        <aside className="hidden w-56 shrink-0 lg:block" aria-label="Filters">
          {filterBody}
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <p className="num text-xs text-ink-secondary">
              {productsWithRatings.length} piece{productsWithRatings.length === 1 ? "" : "s"}
              {searchParams.q ? ` for "${searchParams.q}"` : ""}
            </p>
            <div className="flex items-center gap-3">
              <FilterSheet activeCount={activeCount}>{filterBody}</FilterSheet>
              <SortSelect
                currentSort={currentSort}
                categoryQuery={[
                  searchParams.category ? `category=${searchParams.category}` : "",
                  searchParams.price ? `price=${searchParams.price}` : "",
                  searchParams.q ? `q=${encodeURIComponent(searchParams.q)}` : ""
                ]
                  .filter(Boolean)
                  .map((p) => `${p}&`)
                  .join("")}
              />
            </div>
          </div>
          <ProductGrid products={productsWithRatings} />
        </div>
      </div>
    </div>
  );
}
