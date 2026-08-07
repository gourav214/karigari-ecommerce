import { createAdminSupabase } from "@/lib/supabase/admin";
import type { WishlistItem } from "@/types";

export async function getWishlist(sessionId: string): Promise<WishlistItem[]> {
  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("wishlists")
    .select("*, products(*)")
    .eq("session_id", sessionId);

  if (error) throw new Error("Could not load wishlist");
  return (data ?? []) as WishlistItem[];
}

/** Adds the product if not already saved, otherwise removes it. Returns the new state. */
export async function toggleWishlistItem(sessionId: string, productId: string) {
  const supabase = createAdminSupabase();

  const { data: existing } = await supabase
    .from("wishlists")
    .select("id")
    .eq("session_id", sessionId)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from("wishlists").delete().eq("id", existing.id);
    if (error) throw new Error("Could not remove from wishlist");
    return { saved: false };
  }

  const { error } = await supabase
    .from("wishlists")
    .insert({ session_id: sessionId, product_id: productId });
  if (error) throw new Error("Could not add to wishlist");
  return { saved: true };
}
