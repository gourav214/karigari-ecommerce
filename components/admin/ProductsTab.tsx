"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/utils/formatPrice";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";
import ImageUploader from "./ImageUploader";

export default function ProductsTab() {
  const { authedFetch } = useAdminAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function loadProducts() {
    setLoading(true);
    const res = await authedFetch("/api/admin/products");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function patchProduct(id: string, updates: Partial<Product>) {
    setSavingId(id);
    const res = await authedFetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates)
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
    }
    setSavingId(null);
  }

  if (loading) return <TableSkeleton rows={5} cols={5} />;
  if (products.length === 0) {
    return (
      <EmptyState
        icon="🧶"
        title="No products yet"
        description="Add starter products via supabase/seed.sql, then manage their photos and stock here."
      />
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-secondary">
        Photos, price, and stock status can be edited here. To add a brand-new product or change
        its name/description, use the Supabase table editor directly.
      </p>
      {products.map((product) => {
        const expanded = expandedId === product.id;
        return (
          <div key={product.id} className="border border-border">
            <button
              type="button"
              onClick={() => setExpandedId(expanded ? null : product.id)}
              className="flex w-full items-center gap-3 p-3 text-left"
            >
              <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-surface-hover">
                {product.images[0] && (
                  <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{product.name}</p>
                <p className="text-xs text-ink-secondary">
                  {product.categories?.name} · {formatPrice(product.price)}
                  {!product.in_stock && " · Out of stock"}
                </p>
              </div>
              <span className="shrink-0 text-xs text-ink-secondary">{expanded ? "Close" : "Edit"}</span>
            </button>

            {expanded && (
              <div className="space-y-4 border-t border-border p-4">
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-ink-secondary">
                    Photos
                  </label>
                  <ImageUploader
                    images={product.images}
                    onChange={(images) => patchProduct(product.id, { images })}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`price-${product.id}`}>
                      Price (₹)
                    </label>
                    <input
                      id={`price-${product.id}`}
                      type="number"
                      defaultValue={product.price ?? ""}
                      onBlur={(e) => {
                        const value = e.target.value ? Number(e.target.value) : null;
                        if (value !== product.price) patchProduct(product.id, { price: value });
                      }}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary" htmlFor={`mrp-${product.id}`}>
                      Original price (for a discount badge)
                    </label>
                    <input
                      id={`mrp-${product.id}`}
                      type="number"
                      defaultValue={product.original_price ?? ""}
                      onBlur={(e) => {
                        const value = e.target.value ? Number(e.target.value) : null;
                        if (value !== product.original_price) patchProduct(product.id, { original_price: value });
                      }}
                      className="input"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-5">
                  {(
                    [
                      ["in_stock", "In stock"],
                      ["is_featured", "Featured on homepage"],
                      ["is_bestseller", "Bestseller badge"],
                      ["is_new", "New badge"]
                    ] as const
                  ).map(([field, label]) => (
                    <label key={field} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={Boolean(product[field])}
                        disabled={savingId === product.id}
                        onChange={(e) => patchProduct(product.id, { [field]: e.target.checked })}
                        className="h-5 w-5"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
