"use client";

import Link from "next/link";
import Image from "next/image";
import { X, Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/lib/context/CartContext";
import { formatPrice } from "@/lib/utils/formatPrice";
import { useEscapeKey } from "@/lib/hooks/useEscapeKey";
import EmptyState from "./EmptyState";

export default function CartDrawer() {
  const { cart, isDrawerOpen, closeDrawer, updateQuantity, removeItem, subtotal } = useCart();
  const items = cart?.cart_items ?? [];
  useEscapeKey(isDrawerOpen, closeDrawer);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.button
            key="backdrop"
            aria-label="Close cart"
            onClick={closeDrawer}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[250] bg-black/30"
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className="fixed right-0 top-0 z-[260] flex h-full w-full max-w-sm flex-col bg-bg shadow-xl dark:bg-bg-dark"
          >
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="font-heading text-xl font-semibold text-primary-dark">Your Cart</h2>
          <button
            onClick={closeDrawer}
            aria-label="Close cart"
            className="flex h-11 w-11 items-center justify-center text-primary-dark transition-colors hover:text-secondary-dark"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div onClick={closeDrawer}>
              <EmptyState
                title="Your cart is empty"
                actionLabel="Continue Shopping"
                actionHref="/products"
              />
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[2px] bg-surface-hover">
                    {item.products?.images[0] && (
                      <Image
                        src={item.products.images[0]}
                        alt={item.products.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.products?.name}</p>
                    <p className="text-xs text-ink-secondary">
                      {formatPrice(item.products?.price ?? null)}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex items-center rounded-[2px] border border-border">
                        <button
                          className="flex h-11 w-11 items-center justify-center"
                          aria-label={`Decrease quantity of ${item.products?.name}`}
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        >
                          <Minus size={16} aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-sm">{item.quantity}</span>
                        <button
                          className="flex h-11 w-11 items-center justify-center"
                          aria-label={`Increase quantity of ${item.products?.name}`}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        className="link-gold text-xs !border-error !text-error"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border p-5">
            <div className="mb-4 flex justify-between font-num font-semibold">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <Link href="/checkout" onClick={closeDrawer} className="btn btn-primary w-full">
              Proceed to WhatsApp Order
            </Link>
            <Link href="/cart" onClick={closeDrawer} className="btn btn-outline mt-3 w-full">
              View Full Cart
            </Link>
          </div>
        )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
