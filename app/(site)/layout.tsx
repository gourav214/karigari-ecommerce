import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/lib/context/CartContext";
import { WishlistProvider } from "@/lib/context/WishlistContext";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Category } from "@/types";

// Storefront-only chrome and state — the cart/wishlist a customer is
// building has no meaning inside /admin, so those providers (and the
// Navbar/Footer that go with them) live here now, not in the shared root
// layout. This route group covers every customer-facing page; /admin is
// a sibling outside it with its own layout.
export const revalidate = 3600; // categories change rarely — cache the nav/footer query

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const supabase = createPublicSupabase();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

  return (
    <SiteProviders categories={(categories as Category[] | null) ?? []}>
      {children}
    </SiteProviders>
  );
}

// Small wrapper only so the async data-fetch above and the client-side
// provider tree can both live in one file without the providers
// themselves needing to be Server Components.
function SiteProviders({
  categories,
  children
}: {
  categories: Category[];
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <WishlistProvider>
        <Navbar categories={categories} />
        <main id="main">{children}</main>
        <Footer categories={categories} />
        <WhatsAppButton />
        <CartDrawer />
      </WishlistProvider>
    </CartProvider>
  );
}
