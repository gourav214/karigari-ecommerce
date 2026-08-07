import { slugify } from "./slugify";

export interface Heading {
  id: string;
  text: string;
  depth: 2 | 3;
}

/**
 * Scans raw MDX/markdown for ## and ### headings and builds a table of
 * contents. IDs are generated with the same slugify() used by the custom
 * h2/h3 renderers passed to MDXRemote, so TOC links land on the right
 * heading. A running "seen" count disambiguates duplicate heading text.
 */
export function extractHeadings(source: string): Heading[] {
  const lines = source.split("\n");
  const seen = new Map<string, number>();
  const headings: Heading[] = [];

  for (const line of lines) {
    const match = /^(##|###)\s+(.*)$/.exec(line.trim());
    if (!match) continue;

    const [, marker, rawText] = match;
    const depth = (marker?.length ?? 2) as 2 | 3;
    const text = (rawText ?? "").trim();
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;

    headings.push({ id, text, depth });
  }

  return headings;
}
