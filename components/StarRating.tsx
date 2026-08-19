"use client";

import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const SIZES = { sm: 12, md: 16, lg: 20 };

export default function StarRating({ value, onChange, size = "md", label }: StarRatingProps) {
  const interactive = Boolean(onChange);
  const px = SIZES[size];

  return (
    <div
      role={interactive ? "radiogroup" : "img"}
      aria-label={label ?? `Rated ${value} out of 5 stars`}
      className="inline-flex gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        const starIcon = (
          <Star
            size={px}
            className={filled ? "fill-secondary text-secondary" : "fill-transparent text-border"}
            aria-hidden="true"
          />
        );
        if (!interactive) {
          return <span key={star}>{starIcon}</span>;
        }
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onClick={() => onChange?.(star)}
            className="leading-none"
          >
            {starIcon}
          </button>
        );
      })}
    </div>
  );
}
