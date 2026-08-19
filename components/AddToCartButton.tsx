"use client";

import { useState } from "react";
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
    await addItem(product.id, quantity);
    setAdding(false);
    setQuantity(1);
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 items-center rounded-[2px] border border-border">
        <button
          type="button"
          className="h-full w-12"
          aria-label="Decrease quantity"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
        >
          <Minus size={16} aria-hidden="true" />
        </button>
        <span className="w-8 text-center">{quantity}</span>
        <button
          type="button"
          className="h-full w-12"
          aria-label="Increase quantity"
          onClick={() => setQuantity((q) => q + 1)}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
      <button type="button" onClick={handleAdd} disabled={adding} className="btn btn-primary flex-1">
        {adding ? "Adding…" : "Add to Cart"}
      </button>
    </div>
  );
}
