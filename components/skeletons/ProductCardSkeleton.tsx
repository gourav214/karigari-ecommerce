export default function ProductCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-[2px] border border-border bg-surface dark:bg-surface-dark">
      <div className="aspect-square bg-surface-hover" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 rounded bg-surface-hover" />
        <div className="h-4 w-4/5 rounded bg-surface-hover" />
        <div className="h-4 w-1/3 rounded bg-surface-hover" />
        <div className="h-11 w-full rounded bg-surface-hover" />
      </div>
    </div>
  );
}
