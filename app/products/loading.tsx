import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";

export default function Loading() {
  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto h-10 w-56 animate-pulse rounded bg-surface-hover" />
      <div className="mt-10">
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}
