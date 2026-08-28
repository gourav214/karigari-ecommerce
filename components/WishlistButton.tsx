"use client";

import { motion, AnimatePresence } from "framer-motion";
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
    <motion.button
      type="button"
      onClick={(e) => {
        e.preventDefault(); // in case it's nested inside a <Link>
        e.stopPropagation();
        toggle(productId);
      }}
      whileTap={{ scale: 0.85 }}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`flex h-11 w-11 items-center justify-center border border-border bg-bg/90 dark:bg-bg-dark/90 ${className ?? ""}`}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={saved ? "saved" : "unsaved"}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 22 }}
          className="flex"
        >
          <Heart
            size={20}
            className={saved ? "fill-accent text-accent" : "text-ink-secondary"}
            aria-hidden="true"
          />
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
