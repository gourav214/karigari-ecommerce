"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Check, MessageCircle, ShoppingBag, SlidersHorizontal } from "lucide-react";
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
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const waText = encodeURIComponent(`Hi, I'm interested in the ${product.name}`);
  const isCartable = product.pricing_model === "fixed" && product.in_stock;
  const needsChoice = isCartable && (product.sizes.length > 1 || product.colors.length > 1);
  const discount =
    product.original_price && product.original_price > (product.price ?? 0)
      ? Math.round(((product.original_price - (product.price ?? 0)) / product.original_price) * 100)
      : 0;

  // .btn is deliberately generous (min-w-[120px], px-7) for hero/form
  // buttons — right everywhere else, but on a 2-column mobile grid a
  // card's content area is only ~120px wide *after* its own padding, so
  // that minimum width plus padding was forcing these buttons (and the
  // card along with them) wider than their grid cell. Scoped override,
  // not a change to .btn itself, which stays correct for its other uses.
  const cardBtnClass =
    "btn w-full !min-w-0 !px-3 !text-[11px] !tracking-[0.04em] sm:!px-5 sm:!text-xs sm:!tracking-[0.08em]";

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
    try {
      await addItem(product.id, 1);
      setJustAdded(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setJustAdded(false), 2000);
    } catch {
      // addItem already showed an error toast — nothing more to do here,
      // just don't show the "Added" success state.
    }
    setAdding(false);
  }

  return (
    <article className="group flex h-full flex-col border border-border bg-surface transition-colors hover:border-secondary/60 dark:bg-surface-dark">
      <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-surface-hover to-primary-50">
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
                className={`object-cover transition-opacity duration-500 motion-reduce:transition-none ${
                  product.images[1] ? "group-hover:opacity-0" : ""
                }`}
              />
              {/* Alternate view: crossfades in on hover if a second photo exists */}
              {product.images[1] && (
                <Image
                  src={product.images[1]}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="scale-[1.03] object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none"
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
          <span className="pointer-events-none absolute left-3 top-3 z-10 bg-bg/90 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-primary-dark backdrop-blur">
            {badge}
          </span>
        )}
        {!product.in_stock && (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-primary/90 py-2 text-center text-[10px] uppercase tracking-[0.18em] text-white">
            Sold out
          </span>
        )}
        <WishlistButton productId={product.id} className="absolute right-2 top-2 z-10" />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="eyebrow !text-ink-secondary">{product.categories?.name}</span>
        <h3 className="mt-1 font-heading text-lg font-semibold leading-snug">
          <Link href={`/products/${product.slug}`} className="line-clamp-2 hover:text-primary-dark">
            {product.name}
          </Link>
        </h3>

        {product.reviewCount ? (
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-secondary">
            <StarRating value={product.averageRating ?? 0} size="sm" />
            <span>({product.reviewCount})</span>
          </div>
        ) : null}

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="num text-base font-semibold">
            {product.pricing_model === "custom_quote" ? "Custom Quote" : formatPrice(product.price)}
          </span>
          {discount > 0 && (
            <>
              <span className="num text-[11px] text-ink-secondary line-through">
                {formatPrice(product.original_price)}
              </span>
              <span className="num text-[11px] font-medium text-accent">{discount}% off</span>
            </>
          )}
        </div>

        <p className="mt-1 text-[11px] text-ink-secondary">
          {product.in_stock
            ? product.pricing_model === "fixed"
              ? `Ready to ship · ${product.delivery_timeline}`
              : `Made to order · ${product.delivery_timeline}`
            : "Currently unavailable — ask us on WhatsApp for a remake"}
        </p>

        <div className="mt-auto pt-4">
          {!product.in_stock ? (
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${cardBtnClass} btn-outline`}
            >
              <MessageCircle size={13} className="shrink-0" aria-hidden="true" />
              <span className="truncate">Ask on WhatsApp</span>
            </a>
          ) : needsChoice ? (
            <Link
              href={`/products/${product.slug}`}
              className={`${cardBtnClass} btn-outline`}
              aria-label={`Choose options for ${product.name}`}
            >
              <SlidersHorizontal size={13} className="shrink-0" aria-hidden="true" />
              <span className="truncate">Choose options</span>
            </Link>
          ) : isCartable ? (
            <motion.button
              type="button"
              disabled={adding}
              onClick={quickAdd}
              whileTap={{ scale: 0.96 }}
              className={`${cardBtnClass} btn-primary`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={justAdded ? "added" : adding ? "adding" : "idle"}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="inline-flex min-w-0 items-center gap-1.5"
                >
                  {justAdded ? <Check size={13} className="shrink-0" aria-hidden="true" /> : <ShoppingBag size={13} className="shrink-0" aria-hidden="true" />}
                  <span className="truncate">{justAdded ? "Added to Bag" : adding ? "Adding…" : "Add to Bag"}</span>
                </motion.span>
              </AnimatePresence>
            </motion.button>
          ) : (
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${cardBtnClass} btn-outline`}
            >
              <MessageCircle size={13} className="shrink-0" aria-hidden="true" />
              <span className="truncate">Inquire on WhatsApp</span>
            </a>
          )}
        </div>
        <span aria-live="polite" className="sr-only">
          {justAdded ? `${product.name} added to your bag` : ""}
        </span>
      </div>
    </article>
  );
}

export default memo(ProductCard);
