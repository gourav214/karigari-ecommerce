"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useCart } from "@/lib/context/CartContext";
import { formatPrice } from "@/lib/utils/formatPrice";
import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";
import EmptyState from "@/components/EmptyState";

export default function WishlistPage() {
  const { items, loading, toggle } = useWishlist();
  const { addItem } = useCart();

  if (loading) {
    return (
      <div className="container-page py-12 md:py-20">
        <div className="mx-auto h-8 w-48 animate-pulse rounded bg-surface-hover" />
        <div className="mt-10">
          <ProductGridSkeleton count={4} />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart on anything you love to save it here."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-12 md:py-20">
      <span className="eyebrow">Saved for later</span>
      <h1 className="mt-2">Your Wishlist</h1>
      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => {
          const product = item.products;
          if (!product) return null;
          const isCartable = product.pricing_model === "fixed" && product.in_stock;

          return (
            <article
              key={item.id}
              className="card-craft flex flex-col overflow-hidden rounded-[2px]"
            >
              <div className="relative aspect-square bg-gradient-to-br from-surface-hover to-primary-50">
                <Link href={`/products/${product.slug}`}>
                  {product.images[0] && (
                    <Image src={product.images[0]} alt={product.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => toggle(product.id)}
                  aria-label="Remove from wishlist"
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg/90 dark:bg-bg-dark/90"
                >
                  <Heart size={18} className="fill-accent text-accent" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <Link href={`/products/${product.slug}`}>
                  <h3 className="font-heading text-lg font-semibold">{product.name}</h3>
                </Link>
                <span className="mt-auto font-num font-semibold">
                  {product.pricing_model === "custom_quote" ? "Custom Quote" : formatPrice(product.price)}
                </span>
                {isCartable ? (
                  <button
                    type="button"
                    onClick={() => addItem(product.id, 1).catch(() => {})}
                    className="btn btn-primary mt-2 w-full"
                  >
                    Add to Cart
                  </button>
                ) : (
                  <Link href={`/products/${product.slug}`} className="btn btn-outline mt-2 w-full">
                    View Details
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
