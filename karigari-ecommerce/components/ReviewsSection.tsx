"use client";

import { useState, type FormEvent } from "react";
import type { Review } from "@/types";
import StarRating from "./StarRating";
import { useToast } from "@/lib/context/ToastContext";

interface ReviewsSectionProps {
  productId: string;
  initialReviews: Review[];
  initialAverage: number;
}

export default function ReviewsSection({
  productId,
  initialReviews,
  initialAverage
}: ReviewsSectionProps) {
  const [reviews, setReviews] = useState(initialReviews);
  const [average, setAverage] = useState(initialAverage);
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const { showToast } = useToast();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rating === 0) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        name: String(form.get("name") ?? ""),
        rating,
        text: String(form.get("text") ?? "")
      })
    });

    if (res.ok) {
      const refreshed = await fetch(`/api/reviews?productId=${productId}`);
      if (refreshed.ok) {
        const data = await refreshed.json();
        setReviews(data.reviews);
        setAverage(data.averageRating);
      }
      setStatus("sent");
      setRating(0);
      e.currentTarget.reset();
      showToast("Review submitted — thank you!");
    } else {
      setStatus("error");
    }
  }

  return (
    <section className="mt-16 border-t border-border pt-12">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl">Reviews</h2>
        {reviews.length > 0 && (
          <span className="flex items-center gap-2 text-sm text-ink-secondary">
            <StarRating value={average} size="sm" /> {average.toFixed(1)} ({reviews.length})
          </span>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 text-ink-secondary">No reviews yet — be the first to share yours.</p>
      ) : (
        <ul className="mt-6 space-y-6">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-md border border-border bg-surface p-5 dark:bg-surface-dark">
              <div className="flex items-center justify-between">
                <p className="font-medium">{review.name}</p>
                <StarRating value={review.rating} size="sm" />
              </div>
              <p className="mt-2 text-sm text-ink-secondary">{review.text}</p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="mt-8 max-w-lg rounded-md border border-border bg-surface p-6 dark:bg-surface-dark">
        <h3 className="text-lg">Write a review</h3>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium">Your rating</label>
          <StarRating value={rating} onChange={setRating} size="lg" label="Select a rating" />
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="review-name">Name</label>
          <input id="review-name" name="name" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="review-text">Review</label>
          <textarea id="review-text" name="text" rows={3} required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary mt-4 w-full sm:w-auto">
          {status === "sending" ? "Submitting…" : "Submit Review"}
        </button>
        {status === "sent" && <p className="mt-3 text-sm text-success" role="status">✓ Thanks for your review!</p>}
        {status === "error" && (
          <p className="mt-3 text-sm text-error" role="status">
            {rating === 0 ? "Please select a star rating." : "Something went wrong — please try again."}
          </p>
        )}
      </form>
    </section>
  );
}
