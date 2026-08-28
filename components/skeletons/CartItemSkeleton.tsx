export default function CartItemSkeleton() {
  return (
    <div className="flex animate-pulse gap-3" role="status" aria-label="Loading cart">
      <div className="h-20 w-20 shrink-0 rounded-[2px] bg-surface-hover" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 rounded bg-surface-hover" />
        <div className="h-3 w-1/3 rounded bg-surface-hover" />
        <div className="h-8 w-24 rounded-[2px] bg-surface-hover" />
      </div>
    </div>
  );
}
