"use client";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const SIZES = { sm: "text-sm", md: "text-xl", lg: "text-2xl" };

export default function StarRating({ value, onChange, size = "md", label }: StarRatingProps) {
  const interactive = Boolean(onChange);

  return (
    <div
      role={interactive ? "radiogroup" : "img"}
      aria-label={label ?? `Rated ${value} out of 5 stars`}
      className={`inline-flex gap-1 text-secondary-dark ${SIZES[size]}`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (!interactive) {
          return (
            <span key={star} aria-hidden="true">
              {filled ? "★" : "☆"}
            </span>
          );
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
            {filled ? "★" : "☆"}
          </button>
        );
      })}
    </div>
  );
}
