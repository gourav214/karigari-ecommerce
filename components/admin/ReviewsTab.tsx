"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import { useToast } from "@/lib/context/ToastContext";
import StarRating from "@/components/StarRating";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

interface AdminReview {
  id: string;
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  is_verified: boolean;
  created_at: string;
  products: { name: string; slug: string } | null;
}

export default function ReviewsTab() {
  const { authedFetch } = useAdminAuth();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"pending" | "all">("pending");

  function load() {
    setLoading(true);
    setLoadError(false);
    authedFetch("/api/admin/reviews")
      .then((res) => {
        if (!res.ok) throw new Error("request failed");
        return res.json();
      })
      .then((data) => setReviews(data.reviews ?? []))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function setVerified(id: string, is_verified: boolean) {
    setBusyId(id);
    try {
      const res = await authedFetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_verified })
      });
      if (res.ok) {
        setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, is_verified } : r)));
        showToast(is_verified ? "Review published" : "Review hidden");
      } else {
        showToast("Could not update that review", "error");
      }
    } catch {
      showToast("Could not reach the server", "error");
    }
    setBusyId(null);
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this review permanently?")) return;
    setBusyId(id);
    try {
      const res = await authedFetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
        showToast("Review deleted");
      } else {
        showToast("Could not delete that review", "error");
      }
    } catch {
      showToast("Could not reach the server", "error");
    }
    setBusyId(null);
  }

  if (loading) return <TableSkeleton rows={4} cols={4} />;
  if (loadError) {
    return (
      <EmptyState icon="⚠️" title="Couldn't load reviews" description="Check your connection and try again.">
        <button type="button" onClick={load} className="btn btn-outline mt-4">Retry</button>
      </EmptyState>
    );
  }

  const visible = filter === "pending" ? reviews.filter((r) => !r.is_verified) : reviews;

  if (reviews.length === 0) {
    return <EmptyState icon="⭐" title="No reviews yet" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-sm">
        <p className="text-ink-secondary">
          New reviews stay hidden from your storefront until you approve them here.
        </p>
        <div className="ml-auto flex gap-1 border border-border p-0.5">
          {(["pending", "all"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-xs capitalize ${
                filter === f ? "bg-primary text-white" : "text-ink-secondary"
              }`}
            >
              {f === "pending" ? `Pending (${reviews.filter((r) => !r.is_verified).length})` : "All"}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon="✅" title="Nothing waiting on you" description="All caught up." />
      ) : (
        <div className="space-y-3">
          {visible.map((review) => (
            <div key={review.id} className="border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">
                    {review.name}
                    <span className="ml-2 text-xs font-normal text-ink-secondary">
                      on {review.products?.name ?? "a deleted product"}
                    </span>
                  </p>
                  <div className="mt-1"><StarRating value={review.rating} size="sm" /></div>
                </div>
                <span
                  className={`px-2 py-0.5 text-[10px] uppercase tracking-wide ${
                    review.is_verified ? "bg-success/15 text-success" : "bg-secondary/20 text-secondary-dark"
                  }`}
                >
                  {review.is_verified ? "Published" : "Pending"}
                </span>
              </div>
              <p className="mt-2 text-sm text-ink">{review.text}</p>
              <div className="mt-3 flex gap-2">
                {!review.is_verified ? (
                  <button
                    type="button"
                    disabled={busyId === review.id}
                    onClick={() => setVerified(review.id, true)}
                    className="btn btn-primary px-4 py-1.5 text-xs"
                  >
                    Approve
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === review.id}
                    onClick={() => setVerified(review.id, false)}
                    className="btn btn-outline px-4 py-1.5 text-xs"
                  >
                    Unpublish
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === review.id}
                  onClick={() => remove(review.id)}
                  className="px-4 py-1.5 text-xs text-error"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
