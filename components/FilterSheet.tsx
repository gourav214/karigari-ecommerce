"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

export default function FilterSheet({
  activeCount,
  children
}: {
  activeCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-outline btn lg:hidden">
        <SlidersHorizontal size={15} aria-hidden="true" />
        Filters{activeCount > 0 ? ` (${activeCount})` : ""}
      </button>

      {open && (
        <div className="fixed inset-0 z-[200] flex flex-col bg-bg dark:bg-bg-dark lg:hidden">
          <div className="flex h-16 items-center justify-between border-b border-border px-5">
            <span className="font-heading text-xl font-semibold text-primary-dark">Filters</span>
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => setOpen(false)}
              className="flex size-11 items-center justify-center text-primary-dark"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-6" onClick={() => setOpen(false)}>
            {children}
          </div>
        </div>
      )}
    </>
  );
}
