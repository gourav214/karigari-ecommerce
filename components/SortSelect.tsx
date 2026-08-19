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
    <label className="flex items-center gap-2 text-xs text-ink-secondary">
      <span className="hidden sm:inline">Sort</span>
      <select
        id="sort"
        defaultValue={currentSort}
        className="min-h-11 rounded-[2px] border border-border bg-bg px-3 text-xs text-ink outline-none focus:border-primary dark:bg-bg-dark"
        onChange={(e) => router.push(`/products?${categoryQuery}sort=${e.target.value}`)}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </label>
  );
}
