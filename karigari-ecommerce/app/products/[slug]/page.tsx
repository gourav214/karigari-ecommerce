import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { productSchema, breadcrumbSchema } from "@/lib/seo/schema";
import { formatPrice } from "@/lib/utils/formatPrice";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";
import ReviewsSection from "@/components/ReviewsSection";
import { getReviewsForProduct } from "@/lib/api/reviews";
import StarRating from "@/components/StarRating";
import ProductGallery from "@/components/ProductGallery";
import Breadcrumbs from "@/components/Breadcrumbs";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

export const revalidate = 3600;


async function getProduct(slug: string): Promise<Product | null> {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("slug", slug)
    .single();
  return data as Product | null;
}

export async function generateStaticParams() {
  const supabase = createPublicSupabase();
  const { data } = await supabase.from("products").select("slug");
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await getProduct(params.slug);
  if (!product) return {};
  return buildMetadata({
    title: product.seo_title ?? product.name,
    description: product.seo_description ?? product.description,
    path: `/products/${product.slug}`,
    image: product.images[0]
  });
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug);
  if (!product) notFound();

  const { reviews, averageRating, totalReviews } = await getReviewsForProduct(product.id);

  const waText = encodeURIComponent(`Hi, I'm interested in the ${product.name}`);
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: product.name, path: `/products/${product.slug}` }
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

      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative">
          <ProductGallery images={product.images} productName={product.name} />
          <WishlistButton productId={product.id} className="absolute right-4 top-4 z-10" />
        </div>
        <div>
          <span className="text-xs uppercase tracking-wide text-ink-secondary">
            {product.categories?.name}
          </span>
          <h1 className="mt-2">{product.name}</h1>
          {totalReviews > 0 && (
            <div className="mt-1 flex items-center gap-2 text-sm text-ink-secondary">
              <StarRating value={averageRating} size="sm" />
              {averageRating.toFixed(1)} ({totalReviews} review{totalReviews === 1 ? "" : "s"})
            </div>
          )}
          <p className="mt-2 font-num text-xl font-semibold">
            {product.pricing_model === "custom_quote" ? "Custom Quote" : formatPrice(product.price)}
          </p>
          <p className="mt-4 text-ink-secondary">{product.description}</p>

          {product.materials.length > 0 && (
            <p className="mt-4 text-sm">
              <strong>Materials:</strong> {product.materials.join(", ")}
            </p>
          )}
          <p className="mt-1 text-sm">
            <strong>Delivery:</strong> {product.delivery_timeline}
          </p>

          <div className="mt-8">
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
        </div>
      </div>

      <ReviewsSection productId={product.id} initialReviews={reviews} initialAverage={averageRating} />
    </div>
  );
}
