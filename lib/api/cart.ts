import { createAdminSupabase } from "@/lib/supabase/admin";
import type { Cart, CartItemVariant } from "@/types";

async function getOrCreateCart(sessionId: string) {
  const supabase = createAdminSupabase();

  // Atomic get-or-create via upsert, rather than a separate select-then-
  // insert — the previous check-then-insert had a real race: the initial
  // cart load (on mount) and a fast first "Add to Bag" click can both miss
  // the "does it exist" check at nearly the same moment, both try to
  // insert, and the second one fails on the session_id unique constraint.
  // `ignoreDuplicates: false` + `onConflict` makes this a genuine upsert:
  // if the row already exists, this returns it instead of erroring.
  const { data, error } = await supabase
    .from("carts")
    .upsert({ session_id: sessionId }, { onConflict: "session_id", ignoreDuplicates: false })
    .select("id")
    .single();

  if (error || !data) throw new Error("Could not create cart");
  return data.id as string;
}

export async function getCart(sessionId: string): Promise<Cart | null> {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { data: items, error } = await supabase
    .from("cart_items")
    .select("*, products(*)")
    .eq("cart_id", cartId);

  if (error) throw new Error("Could not load cart");

  return { id: cartId, session_id: sessionId, cart_items: items ?? [] };
}

export async function addOrUpdateCartItem(
  sessionId: string,
  productId: string,
  quantity: number,
  variant?: CartItemVariant
) {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { error } = await supabase
    .from("cart_items")
    .upsert(
      { cart_id: cartId, product_id: productId, quantity, variant: variant ?? {} },
      { onConflict: "cart_id,product_id,variant" }
    );
  if (error) throw new Error("Could not add/update cart item");

  return getCart(sessionId);
}

export async function removeCartItem(sessionId: string, cartItemId: string) {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", cartItemId)
    .eq("cart_id", cartId); // ensures a session can only delete its own items

  if (error) throw new Error("Could not remove cart item");
  return getCart(sessionId);
}

export async function clearCart(sessionId: string) {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { error } = await supabase.from("cart_items").delete().eq("cart_id", cartId);
  if (error) throw new Error("Could not clear cart");
  return getCart(sessionId);
}
