"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface AccordionItem {
  title: string;
  content: string;
}

export default function Accordion({ items }: { items: AccordionItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border border-y border-border">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={item.title}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={`accordion-panel-${i}`}
              className="flex w-full items-center justify-between py-4 text-left font-heading text-lg font-semibold"
            >
              {item.title}
              <ChevronDown
                size={20}
                className={`shrink-0 text-ink-secondary transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div id={`accordion-panel-${i}`} className="pb-4 text-sm text-ink-secondary">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
