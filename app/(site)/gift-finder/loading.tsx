import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";

export default function Loading() {
  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto h-10 w-56 animate-pulse rounded bg-surface-hover" />
      <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[70px] animate-pulse rounded-[2px] bg-surface-hover" />
        ))}
      </div>
      <div className="mt-12">
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}
