import type { Product } from "@/types";
import { SITE_URL, SITE_NAME } from "@/lib/constants/site";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    slogan: "Handmade with Love, Crafted with Devotion",
    description:
      "Premium handmade woolen toys, god idol dresses, pooja thali designs, festival gifts and crochet accessories, handcrafted in India.",
    sameAs: [
      "https://www.instagram.com/karigaribyradharani",
      "https://www.facebook.com/karigaribyradharani"
    ]
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/blog?q={search_term_string}` },
      "query-input": "required name=search_term_string"
    }
  };
}

export function productSchema(
  product: Product,
  ratingSummary?: { averageRating: number; totalReviews: number }
) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    brand: { "@type": "Brand", name: SITE_NAME },
    ...(ratingSummary && ratingSummary.totalReviews > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: ratingSummary.averageRating.toFixed(1),
            reviewCount: ratingSummary.totalReviews
          }
        }
      : {}),
    ...(product.price
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: product.price,
            availability: product.in_stock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            url: `${SITE_URL}/products/${product.slug}`
          }
        }
      : {})
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`
    }))
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer }
    }))
  };
}

export function itemListSchema(products: { name: string; slug: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/products/${p.slug}`,
      name: p.name
    }))
  };
}

export function blogPostingSchema(post: {
  title: string;
  excerpt: string | null;
  slug: string;
  cover_image: string | null;
  author_name: string | null;
  published_at: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.cover_image ? [post.cover_image] : undefined,
    author: { "@type": "Person", name: post.author_name ?? SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
    datePublished: post.published_at ?? undefined,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`
  };
}
