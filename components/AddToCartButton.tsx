"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/lib/context/CartContext";

export default function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const isCartable = product.pricing_model === "fixed" && product.in_stock;

  if (!isCartable) {
    return (
      <p className="mt-2 text-sm text-ink-secondary">
        {product.in_stock
          ? "This is a made-to-order piece — use the WhatsApp button below for a quote."
          : "Currently out of stock."}
      </p>
    );
  }

  async function handleAdd() {
    setAdding(true);
    try {
      await addItem(product.id, quantity);
      setQuantity(1);
    } catch {
      // addItem already showed an error toast — quantity intentionally
      // stays as-is so the person doesn't have to re-enter it to retry.
    }
    setAdding(false);
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 items-center rounded-[2px] border border-border">
        <motion.button
          type="button"
          className="flex h-full w-12 items-center justify-center disabled:opacity-30"
          aria-label="Decrease quantity"
          disabled={quantity <= 1}
          whileTap={quantity > 1 ? { scale: 0.85 } : undefined}
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
        >
          <Minus size={16} aria-hidden="true" />
        </motion.button>
        <span className="w-8 overflow-hidden text-center">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={quantity}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="num block"
            >
              {quantity}
            </motion.span>
          </AnimatePresence>
        </span>
        <motion.button
          type="button"
          className="flex h-full w-12 items-center justify-center"
          aria-label="Increase quantity"
          whileTap={{ scale: 0.85 }}
          onClick={() => setQuantity((q) => q + 1)}
        >
          <Plus size={16} aria-hidden="true" />
        </motion.button>
      </div>
      <button type="button" onClick={handleAdd} disabled={adding} className="btn btn-primary flex-1">
        {adding ? "Adding…" : "Add to Cart"}
      </button>
    </div>
  );
}
