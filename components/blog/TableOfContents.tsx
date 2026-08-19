import type { Heading } from "@/lib/utils/extractHeadings";

export default function TableOfContents({ headings }: { headings: Heading[] }) {
  if (headings.length === 0) return null;

  return (
    <nav aria-label="Table of contents" className="rounded-[2px] border border-border bg-surface p-5 dark:bg-surface-dark lg:sticky lg:top-24">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-secondary">On this page</p>
      <ul className="space-y-2 text-sm">
        {headings.map((h) => (
          <li key={h.id} className={h.depth === 3 ? "pl-4" : ""}>
            <a href={`#${h.id}`} className="text-ink-secondary hover:text-primary-dark">
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
