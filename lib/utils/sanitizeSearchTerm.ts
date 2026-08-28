/**
 * The product search box's query gets interpolated directly into a
 * PostgREST filter string (`name.ilike.%TERM%,description.ilike.%TERM%`).
 * PostgREST's filter DSL gives special meaning to `,` (separates
 * conditions), `.` and `()` (structure) — a search term containing any of
 * those could malform the query (breaking search for anyone who types a
 * comma) or splice in an unintended extra filter clause. `%` and `_` are
 * SQL ILIKE wildcards, so a literal one in someone's search should still
 * match literally rather than acting as a wildcard.
 *
 * This isn't classic SQL injection — PostgREST still parameterizes the
 * underlying query — but the filter string itself needs to stay
 * well-formed and mean only what the search box should be able to mean.
 */
export function sanitizeSearchTerm(raw: string): string {
  return raw
    .replace(/[,().]/g, " ") // structural PostgREST filter syntax — not meaningful in a product search anyway
    .replace(/[%_\\]/g, "\\$&") // escape ILIKE wildcards so they match literally
    .trim()
    .slice(0, 200);
}
