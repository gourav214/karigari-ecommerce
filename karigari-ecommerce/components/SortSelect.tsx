"use client";

import { useRouter } from "next/navigation";

const SORT_OPTIONS = [
  { value: "", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" }
];

export default function SortSelect({
  currentSort,
  categoryQuery
}: {
  currentSort: string;
  categoryQuery: string;
}) {
  const router = useRouter();

  return (
    <div className="mt-6 flex justify-end">
      <label className="sr-only" htmlFor="sort">Sort products</label>
      <select
        id="sort"
        defaultValue={currentSort}
        className="rounded-sm border border-border bg-bg px-3 py-2 text-sm dark:bg-bg-dark"
        onChange={(e) => router.push(`/products?${categoryQuery}sort=${e.target.value}`)}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}
