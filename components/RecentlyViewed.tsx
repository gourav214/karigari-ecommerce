"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/utils/formatPrice";

const STORAGE_KEY = "karigari_recently_viewed";

export default function RecentlyViewed({ currentProductId }: { currentProductId: string }) {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const ids = JSON.parse(stored) as string[];
        // Filter out current product and limit to 4
        const filtered = ids.filter(id => id !== currentProductId).slice(0, 4);
        if (filtered.length === 0) return;
        // Fetch product details (we'll use a public API call)
        fetch(`/api/products?ids=${filtered.join(",")}`)
          .then(res => res.json())
          .then(data => setProducts(data.products || []))
          .catch(() => {});
      } catch {}
    }
    // Update recently viewed list
    const update = () => {
      const stored = localStorage.getItem(STORAGE_KEY);
      let ids: string[] = stored ? JSON.parse(stored) : [];
      ids = ids.filter(id => id !== currentProductId);
      ids.unshift(currentProductId);
      if (ids.length > 10) ids = ids.slice(0, 10);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    };
    update();
  }, [currentProductId]);

  if (products.length === 0) return null;

  return (
    <section className="mt-20 border-t border-border pt-12">
      <h2 className="text-2xl">Recently Viewed</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {products.map((product) => (
          <Link key={product.id} href={`/products/${product.slug}`} className="group block">
            <div className="aspect-square overflow-hidden rounded-lg bg-surface-hover">
              {product.images[0] && (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={200}
                  height={200}
                  className="object-cover transition-transform group-hover:scale-105"
                />
              )}
            </div>
            <p className="mt-2 text-sm font-medium line-clamp-1">{product.name}</p>
            <p className="text-sm font-num">{formatPrice(product.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}