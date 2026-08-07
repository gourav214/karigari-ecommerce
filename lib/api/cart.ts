import { createAdminSupabase } from "@/lib/supabase/admin";
import type { Cart, CartItemVariant } from "@/types";

async function getOrCreateCart(sessionId: string) {
  const supabase = createAdminSupabase();

  const { data: existing } = await supabase
    .from("carts")
    .select("id")
    .eq("session_id", sessionId)
    .maybeSingle();

  if (existing) return existing.id as string;

  const { data: created, error } = await supabase
    .from("carts")
    .insert({ session_id: sessionId })
    .select("id")
    .single();

  if (error || !created) throw new Error("Could not create cart");
  return created.id as string;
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
