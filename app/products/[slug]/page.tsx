import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { productSchema, breadcrumbSchema } from "@/lib/seo/schema";
import { formatPrice } from "@/lib/utils/formatPrice";
import { getProductBySlug, getRelatedProducts } from "@/lib/api/products";
import { getReviewsForProduct, getRatingSummaries, attachRatings } from "@/lib/api/reviews";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";
import ReviewsSection from "@/components/ReviewsSection";
import StarRating from "@/components/StarRating";
import ProductGallery from "@/components/ProductGallery";
import Breadcrumbs from "@/components/Breadcrumbs";
import TrustBadges from "@/components/TrustBadges";
import Accordion from "@/components/Accordion";
import ProductGrid from "@/components/ProductGrid";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

export const revalidate = 3600;

export async function generateStaticParams() {
  const supabase = createPublicSupabase();
  const { data } = await supabase.from("products").select("slug");
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return {};
  return buildMetadata({
    title: product.seo_title ?? product.name,
    description: product.seo_description ?? product.description,
    path: `/products/${product.slug}`,
    image: product.images[0]
  });
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const [{ reviews, averageRating, totalReviews }, related] = await Promise.all([
    getReviewsForProduct(product.id),
    getRelatedProducts(product)
  ]);
  const relatedRatings = await getRatingSummaries(related.map((p) => p.id));
  const relatedWithRatings = attachRatings(related, relatedRatings);

  const waText = encodeURIComponent(`Hi, I'm interested in the ${product.name}`);
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: product.name, path: `/products/${product.slug}` }
  ];

  const accordionItems = [
    { title: "Description", content: product.description },
    ...(product.materials.length > 0
      ? [{ title: "Materials", content: product.materials.join(", ") }]
      : []),
    ...(product.care_instructions
      ? [{ title: "Care Instructions", content: product.care_instructions }]
      : [])
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema(product, { averageRating, totalReviews }))
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbItems)) }}
      />

      <Breadcrumbs items={breadcrumbItems} />

      {/* Gallery -> Title -> Rating -> Price -> Availability -> Quantity/Add to Cart ->
          WhatsApp -> Trust Badges, per the Sprint 2 product-page flow */}
      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative">
          <ProductGallery images={product.images} productName={product.name} />
          <WishlistButton productId={product.id} className="absolute right-4 top-4 z-10" />
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <span className="eyebrow">{product.categories?.name}</span>
          <h1 className="mt-2 font-heading text-4xl leading-[1.1] text-primary-dark">{product.name}</h1>

          {totalReviews > 0 && (
            <div className="mt-1 flex items-center gap-2 text-sm text-ink-secondary">
              <StarRating value={averageRating} size="sm" />
              {averageRating.toFixed(1)} ({totalReviews} review{totalReviews === 1 ? "" : "s"})
            </div>
          )}

          <p className="mt-2 font-num text-xl font-semibold">
            {product.pricing_model === "custom_quote" ? "Custom Quote" : formatPrice(product.price)}
          </p>

          <p className="mt-2 text-sm">
            {product.in_stock ? (
              <span className="text-success">
                {product.pricing_model === "fixed" ? "In Stock" : `Made to Order — ships in ${product.delivery_timeline}`}
              </span>
            ) : (
              <span className="text-error">Currently Out of Stock</span>
            )}
          </p>

          <div className="mt-6">
            <AddToCartButton product={product} />
          </div>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline mt-3 w-full sm:w-auto"
          >
            {product.pricing_model === "fixed" ? "Or Ask on WhatsApp" : "Order on WhatsApp"}
          </a>

          <TrustBadges />

          <Accordion items={accordionItems} />
        </div>
      </div>

      <ReviewsSection productId={product.id} initialReviews={reviews} initialAverage={averageRating} />

      {relatedWithRatings.length > 0 && (
        <section className="mt-20 border-t border-border pt-12">
          <h2 className="text-2xl">You may also like</h2>
          <div className="mt-8">
            <ProductGrid products={relatedWithRatings} />
          </div>
        </section>
      )}
    </div>
  );
}
