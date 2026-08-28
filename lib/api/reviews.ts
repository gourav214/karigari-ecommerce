import { createAdminSupabase } from "@/lib/supabase/admin";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Review } from "@/types";

export async function getReviewsForProduct(productId: string) {
  // Public read — reviews has a public SELECT RLS policy, so this doesn't
  // need the service-role client. (Fixed while adding the batch function
  // below, which was written correctly the first time — this one had been
  // using the admin client unnecessarily.)
  //
  // is_verified=true is required here — without it, every submitted review
  // (including spam, before any moderation) displayed publicly and counted
  // toward the average rating the moment it was submitted. See
  // components/admin/ReviewsTab.tsx for the moderation UI that sets this flag.
  const supabase = createPublicSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .eq("is_verified", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load reviews");

  const reviews = (data ?? []) as Review[];
  const averageRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return { reviews, averageRating, totalReviews: reviews.length };
}

/**
 * Batch rating summaries for a whole product grid in ONE query, not one
 * query per card — the classic N+1 mistake on a listing page. Aggregates
 * client-side rather than adding a Postgres view, since the review volume
 * per page (a few dozen products) makes that unnecessary complexity for now;
 * revisit with a materialized view if the catalog grows into the thousands.
 */
export async function getRatingSummaries(
  productIds: string[]
): Promise<Record<string, { averageRating: number; totalReviews: number }>> {
  if (productIds.length === 0) return {};

  const supabase = createPublicSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .select("product_id, rating")
    .in("product_id", productIds)
    .eq("is_verified", true);

  if (error) return {};

  const totals = new Map<string, { sum: number; count: number }>();
  for (const row of data ?? []) {
    const existing = totals.get(row.product_id) ?? { sum: 0, count: 0 };
    existing.sum += row.rating;
    existing.count += 1;
    totals.set(row.product_id, existing);
  }

  const result: Record<string, { averageRating: number; totalReviews: number }> = {};
  for (const [productId, { sum, count }] of totals) {
    result[productId] = { averageRating: sum / count, totalReviews: count };
  }
  return result;
}

export function attachRatings<T extends { id: string }>(
  products: T[],
  ratings: Record<string, { averageRating: number; totalReviews: number }>
): (T & { averageRating?: number; reviewCount?: number })[] {
  return products.map((p) => ({
    ...p,
    averageRating: ratings[p.id]?.averageRating,
    reviewCount: ratings[p.id]?.totalReviews
  }));
}

export async function createReview(input: {
  productId: string;
  name: string;
  rating: number;
  text: string;
}) {
  const supabase = createAdminSupabase();
  const { error } = await supabase.from("reviews").insert({
    product_id: input.productId,
    name: input.name,
    rating: input.rating,
    text: input.text,
    is_verified: false
  });
  if (error) throw new Error("Could not save review");
}
