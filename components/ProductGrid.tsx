import type { Product } from "@/types";
import ProductCard from "./ProductCard";
import EmptyState from "./EmptyState";

export default function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="No products found"
        description="Try a different category, or ask us on WhatsApp — new pieces are added every week."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-5 sm:gap-6 md:grid-cols-3 md:gap-8 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
