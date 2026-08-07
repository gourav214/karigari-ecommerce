import { cache } from "react";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Product } from "@/types";

/**
 * Wrapped in React's cache() because this is called twice per request —
 * once from generateMetadata, once from the page component — and without
 * memoization that's two identical database queries for the same product
 * on every single page view. cache() dedupes by arguments within one
 * render pass (the standard Next.js App Router pattern for this).
 */
export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("slug", slug)
    .single();
  return data as Product | null;
});

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  if (!product.category_id) return [];
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("category_id", product.category_id)
    .eq("in_stock", true)
    .neq("id", product.id)
    .limit(limit);
  return (data as Product[] | null) ?? [];
}
