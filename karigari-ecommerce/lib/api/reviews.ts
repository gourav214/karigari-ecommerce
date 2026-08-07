import { createAdminSupabase } from "@/lib/supabase/admin";
import type { Review } from "@/types";

export async function getReviewsForProduct(productId: string) {
  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load reviews");

  const reviews = (data ?? []) as Review[];
  const averageRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return { reviews, averageRating, totalReviews: reviews.length };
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
