"use client";

import { useState } from "react";
import { X } from "lucide-react";

/** Small "type and press Enter to add" chip list — used for materials,
 * colors, sizes, and features, which are all just string[] columns. */
export default function TagListInput({
  label,
  values,
  onChange,
  placeholder
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  function commit() {
    const value = draft.trim();
    if (value && !values.includes(value)) onChange([...values, value]);
    setDraft("");
  }

  return (
    <div>
      <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink-secondary">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 border border-border bg-surface-hover px-2 py-1 text-xs"
          >
            {v}
            <button
              type="button"
              onClick={() => onChange(values.filter((x) => x !== v))}
              aria-label={`Remove ${v}`}
              className="text-ink-secondary hover:text-error"
            >
              <X size={11} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commit();
            }
          }}
          onBlur={commit}
          placeholder={placeholder ?? "Type and press Enter…"}
          className="min-w-[120px] flex-1 border-b border-border bg-transparent px-1 py-1 text-sm outline-none focus:border-primary"
        />
      </div>
    </div>
  );
}
