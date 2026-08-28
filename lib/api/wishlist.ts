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

  const { data: existing, error: selectError } = await supabase
    .from("wishlists")
    .select("id")
    .eq("session_id", sessionId)
    .eq("product_id", productId);

  if (selectError) throw new Error("Could not check wishlist");

  if (existing && existing.length > 0) {
    // Delete every matching row — should only ever be one, given the
    // (session_id, product_id) unique constraint, but this doesn't assume
    // that; it clears all of them defensively.
    const { error: deleteError } = await supabase
      .from("wishlists")
      .delete()
      .eq("session_id", sessionId)
      .eq("product_id", productId);
    if (deleteError) throw new Error("Could not remove from wishlist");
  } else {
    const { error: insertError } = await supabase
      .from("wishlists")
      .insert({ session_id: sessionId, product_id: productId });
    // 23505 = unique_violation — a fast double-click raced this same
    // decision in another request and got there first. The end state
    // (saved) is what the caller wanted either way, so this isn't a
    // real failure.
    if (insertError && insertError.code !== "23505") {
      throw new Error("Could not add to wishlist");
    }
  }

  // Deliberately don't infer the result from which branch ran, or from
  // what the delete/insert calls themselves reported — two different
  // versions of this function each trusted a different signal for "did
  // that mutation actually do what I expect", and a live test against
  // the real environment proved each one wrong in turn. Instead, just
  // re-read the actual state directly and report that. A plain read is
  // the one thing already proven reliable here — it's what caught the
  // bug in the previous version to begin with.
  const { data: finalState, error: verifyError } = await supabase
    .from("wishlists")
    .select("id")
    .eq("session_id", sessionId)
    .eq("product_id", productId);

  if (verifyError) throw new Error("Could not confirm wishlist update");
  return { saved: Boolean(finalState && finalState.length > 0) };
}
