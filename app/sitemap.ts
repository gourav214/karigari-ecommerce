import type { MetadataRoute } from "next";
import { createPublicSupabase } from "@/lib/supabase/public";
import { SITE_URL } from "@/lib/constants/site";


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicSupabase();

  const [{ data: products }, { data: categories }, { data: posts }] = await Promise.all([
    supabase.from("products").select("slug, updated_at"),
    supabase.from("categories").select("slug"),
    supabase
      .from("blog_posts")
      .select("slug, updated_at")
      .not("published_at", "is", null)
      .lte("published_at", new Date().toISOString())
  ]);

  const staticRoutes = [
    "", "/products", "/custom-orders", "/faqs", "/contact", "/about", "/blog", "/gift-finder", "/lookbook",
    "/shipping", "/returns", "/privacy", "/terms"
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7
  }));

  const productRoutes = (products ?? []).map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: p.updated_at,
    changeFrequency: "weekly" as const,
    priority: 0.8
  }));

  const categoryRoutes = (categories ?? []).map((c) => ({
    url: `${SITE_URL}/categories/${c.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.6
  }));

  const blogRoutes = (posts ?? []).map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: p.updated_at,
    changeFrequency: "monthly" as const,
    priority: 0.5
  }));

  // Note: /cart, /checkout, /wishlist, and /admin are deliberately excluded —
  // they're noindex (see their layout.tsx files) and have nothing for a
  // crawler to index anyway.
  return [...staticRoutes, ...productRoutes, ...categoryRoutes, ...blogRoutes];
}
