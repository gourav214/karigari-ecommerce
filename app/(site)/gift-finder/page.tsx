import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import type { Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { itemListSchema } from "@/lib/seo/schema";
import { OCCASIONS, RECIPIENTS, FESTIVALS, BUDGETS } from "@/lib/constants/giftFinder";

export const metadata = buildMetadata({
  title: "Gift Finder — Find the Perfect Handmade Gift",
  description: "Filter by occasion, recipient, festival and budget to find the right handmade gift from Karigari by Radha Rani.",
  path: "/gift-finder"
});

export const revalidate = 3600;

interface GiftFinderSearchParams {
  occasion?: string;
  recipient?: string;
  festival?: string;
  budget?: string;
}

export default async function GiftFinderPage({
  searchParams
}: {
  searchParams: GiftFinderSearchParams;
}) {
  const supabase = createPublicSupabase();
  let query = supabase.from("products").select("*, categories(*)").eq("in_stock", true);

  const activeTags = [searchParams.occasion, searchParams.recipient, searchParams.festival].filter(
    Boolean
  ) as string[];
  for (const tag of activeTags) {
    query = query.contains("tags", [tag]);
  }

  const budget = BUDGETS.find((b) => b.value === searchParams.budget);
  if (budget) {
    if (budget.min !== undefined) query = query.gte("price", budget.min);
    if (budget.max !== undefined) query = query.lte("price", budget.max);
  }

  const hasFilters = activeTags.length > 0 || Boolean(budget);
  const { data: products } = hasFilters
    ? await query
    : { data: [] as Product[] }; // don't dump the whole catalog before a filter is chosen

  return (
    <div className="container-page py-12 md:py-20">
      <div className="text-center">
        <span className="eyebrow justify-center">Not Sure Where to Start?</span>
        <h1 className="mt-4">Gift Finder</h1>
        <p className="mx-auto mt-3 max-w-[60ch] text-ink-secondary">
          Tell us who it&apos;s for and what the occasion is — we&apos;ll narrow it down.
        </p>
      </div>

      <form className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4" action="/gift-finder">
        <FilterSelect name="occasion" label="Occasion" options={OCCASIONS} defaultValue={searchParams.occasion} />
        <FilterSelect name="recipient" label="Recipient" options={RECIPIENTS} defaultValue={searchParams.recipient} />
        <FilterSelect name="festival" label="Festival" options={FESTIVALS} defaultValue={searchParams.festival} />
        <FilterSelect name="budget" label="Budget" options={BUDGETS} defaultValue={searchParams.budget} />
        <button type="submit" className="btn btn-primary sm:col-span-2 lg:col-span-4">
          Find Gifts
        </button>
      </form>

      <div className="mt-12">
        {!hasFilters ? (
          <p className="text-center text-ink-secondary">
            Choose at least one filter above to see matching gifts.
          </p>
        ) : (
          <>
            {(products as Product[] | null) && (products as Product[]).length > 0 && (
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify(itemListSchema(products as Product[]))
                }}
              />
            )}
            <ProductGrid products={(products as Product[] | null) ?? []} />
          </>
        )}
      </div>
    </div>
  );
}

function FilterSelect({
  name,
  label,
  options,
  defaultValue
}: {
  name: string;
  label: string;
  options: { label: string; value: string }[];
  defaultValue?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium" htmlFor={`gift-${name}`}>
        {label}
      </label>
      <select
        id={`gift-${name}`}
        name={name}
        defaultValue={defaultValue ?? ""}
        className="input"
      >
        <option value="">Any</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
