"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEscapeKey } from "@/lib/hooks/useEscapeKey";

export default function FilterSheet({
  activeCount,
  children
}: {
  activeCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  useEscapeKey(open, () => setOpen(false));

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-outline btn lg:hidden">
        <SlidersHorizontal size={15} aria-hidden="true" />
        Filters{activeCount > 0 ? ` (${activeCount})` : ""}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className="fixed inset-0 z-[200] flex flex-col bg-bg dark:bg-bg-dark lg:hidden"
          >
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
            <div
              className="flex-1 overflow-y-auto px-5 py-6"
              onClick={(event) => {
                // Only close when an actual filter link was clicked (which
                // is about to navigate anyway) — not on every click inside
                // the sheet, which previously closed it if you tapped a
                // legend, whitespace, or just scrolled with a touch-drag
                // that registered as a click.
                if ((event.target as HTMLElement).closest("a")) setOpen(false);
              }}
            >
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
