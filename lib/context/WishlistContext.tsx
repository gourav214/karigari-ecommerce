"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { WishlistItem } from "@/types";
import { getClientSessionId } from "@/lib/utils/getClientSessionId";

interface WishlistContextValue {
  items: WishlistItem[];
  loading: boolean;
  isSaved: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const refresh = useCallback(async () => {
    const sessionId = getClientSessionId();
    if (!sessionId) return;
    const res = await fetch(`/api/wishlist?sessionId=${encodeURIComponent(sessionId)}`);
    if (res.ok) {
      const data = await res.json();
      const list = (data.items ?? []) as WishlistItem[];
      setItems(list);
      setSavedIds(new Set(list.map((i) => i.product_id)));
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const toggle = useCallback(
    async (productId: string) => {
      const sessionId = getClientSessionId();
      // optimistic update
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.has(productId) ? next.delete(productId) : next.add(productId);
        return next;
      });

      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, productId })
      });

      if (res.ok) {
        await refresh();
      } else {
        // roll back optimistic update on failure
        await refresh();
      }
    },
    [refresh]
  );

  const isSaved = useCallback((productId: string) => savedIds.has(productId), [savedIds]);

  const value = useMemo(
    () => ({ items, loading, isSaved, toggle, refresh }),
    [items, loading, isSaved, toggle, refresh]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
