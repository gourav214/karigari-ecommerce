export default function Loading() {
  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto h-10 w-56 animate-pulse rounded bg-surface-hover" />
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse overflow-hidden rounded-[2px] border border-border">
            <div className="aspect-[16/9] bg-surface-hover" />
            <div className="space-y-2 p-5">
              <div className="h-3 w-1/3 rounded bg-surface-hover" />
              <div className="h-4 w-4/5 rounded bg-surface-hover" />
              <div className="h-3 w-2/3 rounded bg-surface-hover" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
