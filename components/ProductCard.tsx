"use client";

import { memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ShoppingBag, MessageCircle, Eye } from "lucide-react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/utils/formatPrice";
import { useCart } from "@/lib/context/CartContext";
import WishlistButton from "./WishlistButton";
import ProductImagePlaceholder from "./ProductImagePlaceholder";
import StarRating from "./StarRating";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const waText = encodeURIComponent(`Hi, I'm interested in the ${product.name}`);
  const isCartable = product.pricing_model === "fixed" && product.in_stock;
  const primaryMaterial = product.materials[0];

  // One badge only, by priority — not all five at once. Cluttering every
  // card with Bestseller + Limited + New + Custom Order badges is exactly
  // the "everything competes for attention" problem the palette review
  // itself flagged; restraint applies to badges as much as to color.
  const badge = product.is_bestseller
    ? "Bestseller"
    : product.categories?.is_seasonal
      ? "Limited Edition"
      : product.is_new
        ? "New"
        : product.pricing_model !== "fixed"
          ? "Custom Order"
          : null;

  async function quickAdd() {
    setAdding(true);
    await addItem(product.id, 1);
    setAdding(false);
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-transparent bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-border hover:shadow-xl dark:bg-surface-dark">
      <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-surface-hover to-primary-50">
        <Link
          href={`/products/${product.slug}`}
          className="absolute inset-0 z-0"
          aria-label={product.name}
        >
          {product.images[0] ? (
            <>
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              {/* Alternate view: crossfades in on hover if a second photo exists */}
              {product.images[1] && (
                <Image
                  src={product.images[1]}
                  alt={`${product.name} — alternate view`}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <span className="flex h-full items-center justify-center" aria-hidden="true">
              <ProductImagePlaceholder />
            </span>
          )}
        </Link>

        {badge && (
          <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
            {badge}
          </span>
        )}
        <WishlistButton productId={product.id} className="absolute right-4 top-4 z-10" />

        {/* Desktop-only quick-view affordance, revealed on hover */}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden translate-y-2 items-center justify-center gap-1.5 bg-bg/95 py-3 text-xs font-medium tracking-wide opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 dark:bg-bg-dark/95 md:flex">
          <Eye size={14} aria-hidden="true" /> Quick View
        </span>

        {/* Mobile-first quick-add: a large (48x48px) tap target, bottom-right of the image */}
        {isCartable ? (
          <button
            type="button"
            disabled={adding}
            onClick={quickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="absolute bottom-4 right-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-lg transition hover:bg-primary-dark active:scale-95 disabled:opacity-60"
          >
            <ShoppingBag size={20} aria-hidden="true" />
          </button>
        ) : (
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Inquire about ${product.name} on WhatsApp`}
            className="absolute bottom-4 right-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-ink shadow-lg transition hover:bg-[#20BD5A] active:scale-95"
          >
            <MessageCircle size={20} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-6">
        <span className="text-[11px] uppercase tracking-[0.08em] text-ink-secondary">
          {product.categories?.name}
        </span>
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-heading text-xl font-semibold leading-snug">{product.name}</h3>
        </Link>
        {product.reviewCount ? (
          <div className="flex items-center gap-1.5 text-xs text-ink-secondary">
            <StarRating value={product.averageRating ?? 0} size="sm" />
            <span>({product.reviewCount})</span>
          </div>
        ) : null}
        {/* Desktop-only meta: the extra horizontal room is used for a quick fabric/material spec */}
        {primaryMaterial && (
          <span className="hidden text-xs text-ink-secondary md:block">{primaryMaterial}</span>
        )}
        <span className="mt-auto pt-1 font-num text-lg font-semibold">
          {product.pricing_model === "custom_quote" ? "Custom Quote" : formatPrice(product.price)}
        </span>
        {isCartable ? (
          <button
            type="button"
            disabled={adding}
            onClick={quickAdd}
            className="btn btn-primary mt-1 w-full"
          >
            {adding ? "Adding…" : "Add to Cart"}
          </button>
        ) : (
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline mt-1 w-full"
          >
            Inquire on WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}

export default memo(ProductCard);
