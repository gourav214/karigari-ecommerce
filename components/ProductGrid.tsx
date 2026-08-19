import type { Product } from "@/types";
import ProductCard from "./ProductCard";
import EmptyState from "./EmptyState";
import Reveal from "./Reveal";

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
      {products.map((product, i) => (
        <Reveal key={product.id} delay={(i % 4) * 70}>
          <ProductCard product={product} />
        </Reveal>
      ))}
    </div>
  );
}
