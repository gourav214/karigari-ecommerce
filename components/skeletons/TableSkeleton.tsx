export default function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div
      className="animate-pulse overflow-hidden rounded-[2px] border border-border"
      role="status"
      aria-label="Loading"
    >
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-b border-border p-3 last:border-b-0">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-4 flex-1 rounded bg-surface-hover" />
          ))}
        </div>
      ))}
    </div>
  );
}
