"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { formatPrice } from "@/lib/utils/formatPrice";
import CartItemSkeleton from "@/components/skeletons/CartItemSkeleton";
import EmptyState from "@/components/EmptyState";

export default function CartPage() {
  const { cart, loading, updateQuantity, removeItem, subtotal } = useCart();
  const items = cart?.cart_items ?? [];

  if (loading) {
    return (
      <div className="container-page space-y-4 py-12 md:py-20">
        <div className="mx-auto h-8 w-40 animate-pulse rounded bg-surface-hover" />
        {Array.from({ length: 3 }).map((_, i) => (
          <CartItemSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title="Your cart is empty"
          description="Nothing here yet — go find something handmade."
          actionLabel="Continue Shopping"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-12 md:py-20">
      <span className="eyebrow">Your Bag</span>
      <h1 className="mt-2">Your Cart</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <ul className="space-y-6">
          {items.map((item) => (
            <li
              key={item.id}
              className="card-craft flex gap-4 rounded-[2px] p-4"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[2px] bg-surface-hover">
                {item.products?.images[0] && (
                  <Image
                    src={item.products.images[0]}
                    alt={item.products.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col">
                <p className="font-heading text-lg">{item.products?.name}</p>
                <p className="text-sm text-ink-secondary">{formatPrice(item.products?.price ?? null)}</p>
                <div className="mt-auto flex items-center gap-4">
                  <div className="flex h-11 items-center rounded-[2px] border border-border">
                    <button
                      className="h-full w-11"
                      aria-label={`Decrease quantity of ${item.products?.name}`}
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <button
                      className="h-full w-11"
                      aria-label={`Increase quantity of ${item.products?.name}`}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <button className="link-gold text-sm !border-error !text-error" onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-num font-semibold">
                {formatPrice((item.products?.price ?? 0) * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-[2px] border border-border bg-surface p-6 dark:bg-surface-dark">
          <h2 className="font-heading text-lg font-semibold text-primary-dark">Order Summary</h2>
          <div className="mt-4 flex justify-between text-sm text-ink-secondary">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-2 text-xs text-ink-secondary">
            Shipping is confirmed with you directly on WhatsApp based on your location.
          </p>
          <div className="mt-4 flex justify-between border-t border-border pt-4 font-num text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <Link href="/checkout" className="btn btn-primary mt-6 w-full">
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
