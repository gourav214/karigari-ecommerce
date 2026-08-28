"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Cart, CartItemVariant } from "@/types";
import { getClientSessionId } from "@/lib/utils/getClientSessionId";
import { useToast } from "./ToastContext";

interface CartContextValue {
  cart: Cart | null;
  loading: boolean;
  itemCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (productId: string, quantity?: number, variant?: CartItemVariant) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const { showToast } = useToast();

  const refresh = useCallback(async () => {
    const sessionId = getClientSessionId();
    if (!sessionId) return;
    const res = await fetch(`/api/cart?sessionId=${encodeURIComponent(sessionId)}`);
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addItem = useCallback(
    async (productId: string, quantity = 1, variant?: CartItemVariant) => {
      const sessionId = getClientSessionId();
      let res: Response;
      try {
        res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, productId, quantity, variant })
        });
      } catch {
        showToast("Couldn't reach the server — check your connection", "error");
        throw new Error("network error");
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast(data.error ?? "Couldn't add that to your cart", "error");
        throw new Error(data.error ?? "Could not add to cart");
      }
      const data = await res.json();
      setCart(data.cart);
      setDrawerOpen(true);
      showToast("Added to cart");
    },
    [showToast]
  );

  const updateQuantity = useCallback(async (cartItemId: string, quantity: number) => {
    if (!cart) return;
    const item = cart.cart_items.find((i) => i.id === cartItemId);
    if (!item) return;
    const sessionId = getClientSessionId();
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        productId: item.product_id,
        quantity,
        variant: item.variant ?? undefined
      })
    });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, [cart]);

  const removeItem = useCallback(async (cartItemId: string) => {
    const sessionId = getClientSessionId();
    const res = await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, cartItemId })
    });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, []);

  const clearCart = useCallback(async () => {
    const sessionId = getClientSessionId();
    const res = await fetch("/api/cart/clear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId })
    });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, []);

  const itemCount = useMemo(
    () => cart?.cart_items.reduce((sum, i) => sum + i.quantity, 0) ?? 0,
    [cart]
  );
  const subtotal = useMemo(
    () =>
      cart?.cart_items.reduce((sum, i) => sum + (i.products?.price ?? 0) * i.quantity, 0) ?? 0,
    [cart]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount,
        subtotal,
        isDrawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refresh
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
