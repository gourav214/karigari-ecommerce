"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/context/WishlistContext";

export default function WishlistButton({
  productId,
  className
}: {
  productId: string;
  className?: string;
}) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault(); // in case it's nested inside a <Link>
        e.stopPropagation();
        toggle(productId);
      }}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg/90 transition-transform active:scale-90 dark:bg-bg-dark/90 ${className ?? ""}`}
    >
      <Heart
        size={20}
        className={saved ? "fill-accent text-accent" : "text-ink-secondary"}
        aria-hidden="true"
      />
    </button>
  );
}
