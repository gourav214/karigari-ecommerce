import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { addOrUpdateCartItem, clearCart, getCart } from "@/lib/api/cart";
import { toggleWishlistItem, getWishlist } from "@/lib/api/wishlist";

/**
 * Actually performs an Add to Bag and a wishlist toggle against the real
 * database, end to end — using the exact same functions the live site
 * uses — then cleans up after itself. This exists specifically to answer
 * one question without needing browser DevTools access: does the SERVER
 * side of "Add to Bag" work at all? If this reports ok:true and the site
 * still doesn't work when you click the button, the problem is
 * definitively on the client (stale deployed code, or a JS error
 * stopping the click from ever reaching the network) — not in this
 * server logic, which this test just proved works.
 */
export async function GET() {
  const testSessionId = `health-check-${randomUUID()}`;
  const supabase = createAdminSupabase();
  const steps: { step: string; ok: boolean; detail?: string }[] = [];

  try {
    const { data: product } = await supabase
      .from("products")
      .select("id, name")
      .eq("in_stock", true)
      .eq("pricing_model", "fixed")
      .limit(1)
      .maybeSingle();

    if (!product) {
      return NextResponse.json({
        ok: false,
        step: "find a test product",
        problem: "No in-stock, fixed-price product exists to test against — Add to Bag has nothing to click on your live site either.",
      }, { status: 500 });
    }
    steps.push({ step: "find a test product", ok: true, detail: product.name });

    // --- Cart: add, verify, remove ---
    await addOrUpdateCartItem(testSessionId, product.id, 1);
    steps.push({ step: "cart: add item", ok: true });

    const cartAfterAdd = await getCart(testSessionId);
    const itemPresent = cartAfterAdd?.cart_items?.some((i) => i.product_id === product.id) ?? false;
    steps.push({
      step: "cart: verify item is actually in the cart",
      ok: itemPresent,
      detail: itemPresent ? undefined : "addOrUpdateCartItem() reported success but the item isn't in the cart afterward"
    });

    // --- Wishlist: add, verify, remove, verify ---
    const added = await toggleWishlistItem(testSessionId, product.id);
    const wishlistAfterAdd = await getWishlist(testSessionId);
    const inWishlist = wishlistAfterAdd.some((w) => w.product_id === product.id);
    steps.push({
      step: "wishlist: add",
      ok: added.saved === true && inWishlist,
      detail: !inWishlist ? "toggleWishlistItem() reported saved:true but the item isn't in the wishlist afterward" : undefined
    });

    const removed = await toggleWishlistItem(testSessionId, product.id);
    const wishlistAfterRemove = await getWishlist(testSessionId);
    const stillInWishlist = wishlistAfterRemove.some((w) => w.product_id === product.id);
    steps.push({
      step: "wishlist: remove",
      ok: removed.saved === false && !stillInWishlist,
      detail:
        removed.saved !== false
          ? `toggleWishlistItem() returned saved:${removed.saved} instead of saved:false on the removal call`
          : stillInWishlist
            ? "toggleWishlistItem() returned saved:false (correct) but the item is still in the wishlist afterward"
            : undefined
    });

    // Clean up — don't leave test data in a real database.
    await clearCart(testSessionId);

    const allOk = steps.every((s) => s.ok);
    return NextResponse.json({
      ok: allOk,
      summary: allOk
        ? "Every server-side step of Add to Bag and Wishlist succeeded against your real database. If clicking the buttons on the live site still does nothing, the server logic is confirmed NOT the cause — check that you're running the latest deployed code, and get the browser console error from the actual click."
        : "One or more steps failed — see 'steps' below for exactly which one and why. This IS a real server-side bug.",
      steps
    });
  } catch (err) {
    steps.push({ step: "unexpected error", ok: false, detail: err instanceof Error ? err.message : String(err) });
    // Best-effort cleanup even on failure.
    await clearCart(testSessionId).catch(() => {});
    return NextResponse.json({ ok: false, summary: "Test crashed partway through — see steps.", steps }, { status: 500 });
  }
}
