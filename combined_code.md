## File: ./types/index.ts
```ts
export type PricingModel = "fixed" | "made_to_order" | "custom_quote";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  emoji: string | null;
  is_seasonal: boolean;
  season: string | null;
  sort_order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category_id: string | null;
  categories?: Category | null; // populated via Supabase join
  averageRating?: number; // populated separately via getRatingSummaries, not a DB column
  reviewCount?: number;
  description: string;
  pricing_model: PricingModel;
  price: number | null;
  original_price: number | null;
  images: string[];
  materials: string[];
  colors: string[];
  sizes: string[];
  care_instructions: string | null;
  features: string[];
  is_handmade: boolean;
  is_customizable: boolean;
  delivery_timeline: string;
  in_stock: boolean;
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  tags: string[];
  seo_title: string | null;
  seo_description: string | null;
}

export interface Review {
  id: string;
  product_id: string;
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  is_verified: boolean;
  created_at: string;
}

export interface CartItemVariant {
  color?: string;
  size?: string;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  variant: CartItemVariant | null;
  products?: Product; // populated via Supabase join
}

export interface Cart {
  id: string;
  session_id: string;
  cart_items: CartItem[];
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderLineItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number | null;
  variant?: CartItemVariant;
}

export interface OrderAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  id: string;
  cart_id: string | null;
  items: OrderLineItem[];
  subtotal: number;
  total: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address: OrderAddress | null;
  delivery_date: string | null;
  gift_wrap: boolean;
  special_instructions: string | null;
  whatsapp_message: string | null;
  status: OrderStatus;
  created_at: string;
}

export interface CreateOrderInput {
  sessionId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address?: OrderAddress;
  deliveryDate?: string;
  giftWrap?: boolean;
  specialInstructions?: string;
}

export interface WishlistItem {
  id: string;
  session_id: string;
  product_id: string;
  products?: Product;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  author_name: string | null;
  author_avatar: string | null;
  category: string | null;
  tags: string[];
  reading_time: number | null;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
}
```

## File: ./app/blog/loading.tsx
```tsx
export default function Loading() {
  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto h-10 w-56 animate-pulse rounded bg-surface-hover" />
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse overflow-hidden rounded-md border border-border">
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
```

## File: ./app/blog/page.tsx
```tsx
import Link from "next/link";
import { getPublishedPosts, getAllCategories } from "@/lib/api/blog";
import BlogCard from "@/components/blog/BlogCard";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Blog — Crochet, Craft & Devotion",
  description: "Stories on handmade craft, festival traditions, gifting and the making of Karigari by Radha Rani.",
  path: "/blog"
});

export const revalidate = 3600;

export default async function BlogListPage({
  searchParams
}: {
  searchParams: { page?: string; category?: string; q?: string };
}) {
  const page = Number(searchParams.page ?? "1") || 1;
  const { posts, totalPages } = await getPublishedPosts({
    page,
    category: searchParams.category,
    search: searchParams.q
  });
  const categories = await getAllCategories();

  return (
    <div className="container-page py-12 md:py-20">
      <div className="text-center">
        <h1>Karigari Blog</h1>
        <p className="mx-auto mt-3 max-w-[60ch] text-ink-secondary">
          Crochet, craft and devotion — notes from the workshop.
        </p>
      </div>

      <form className="mx-auto mt-8 flex max-w-md gap-2" action="/blog">
        <label className="sr-only" htmlFor="blog-search">Search posts</label>
        <input
          id="blog-search"
          name="q"
          defaultValue={searchParams.q}
          placeholder="Search posts…"
          className="w-full rounded-sm border border-border bg-bg px-3 py-2.5 dark:bg-bg-dark"
        />
        <button type="submit" className="btn btn-outline">Search</button>
      </form>

      {categories.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            href="/blog"
            className={`rounded-full border px-4 py-2 text-sm ${!searchParams.category ? "border-primary bg-primary text-white" : "border-border"}`}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/blog?category=${encodeURIComponent(cat)}`}
              className={`rounded-full border px-4 py-2 text-sm capitalize ${searchParams.category === cat ? "border-primary bg-primary text-white" : "border-border"}`}
            >
              {cat.replace(/-/g, " ")}
            </Link>
          ))}
        </div>
      )}

      {posts.length === 0 ? (
        <p className="mt-16 text-center text-ink-secondary">No posts found.</p>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-12 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/blog?page=${p}${searchParams.category ? `&category=${searchParams.category}` : ""}`}
              className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm ${p === page ? "border-primary bg-primary text-white" : "border-border"}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
```

## File: ./app/blog/[slug]/page.tsx
```tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getPostBySlug, getRelatedPosts } from "@/lib/api/blog";
import { createPublicSupabase } from "@/lib/supabase/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/seo/schema";
import { extractHeadings } from "@/lib/utils/extractHeadings";
import { slugify } from "@/lib/utils/slugify";
import TableOfContents from "@/components/blog/TableOfContents";
import AuthorBio from "@/components/blog/AuthorBio";
import ShareButtons from "@/components/blog/ShareButtons";
import BlogCard from "@/components/blog/BlogCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_URL } from "@/lib/constants/site";

export const revalidate = 3600;


export async function generateStaticParams() {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("slug")
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString());
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);
  if (!post) return {};
  return buildMetadata({
    title: post.seo_title ?? post.title,
    description: post.seo_description ?? post.excerpt ?? post.title,
    path: `/blog/${post.slug}`,
    image: post.cover_image ?? undefined
  });
}

// Headings get a matching id so the MDXRemote-rendered h2/h3 line up with
// the extractHeadings()-generated table of contents links.
function makeHeadingComponents() {
  const seen = new Map<string, number>();
  function idFor(children: React.ReactNode) {
    const text = String(children);
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  }
  return {
    h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h2 id={idFor(props.children)} className="mt-10 scroll-mt-24 text-2xl">{props.children}</h2>
    ),
    h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h3 id={idFor(props.children)} className="mt-8 scroll-mt-24 text-xl">{props.children}</h3>
    ),
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
      <p className="mt-4 leading-relaxed text-ink-secondary" {...props} />
    ),
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
      <ul className="mt-4 list-disc space-y-2 pl-6 text-ink-secondary" {...props} />
    ),
    a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a className="text-primary-dark underline" {...props} />
    )
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPostBySlug(params.slug);
  if (!post) notFound();

  const [related, headings] = await Promise.all([
    getRelatedPosts(post),
    Promise.resolve(extractHeadings(post.content))
  ]);

  const url = `${SITE_URL}/blog/${post.slug}`;
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` }
  ];

  return (
    <article className="container-page py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema(post)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbItems)) }}
      />

      <Breadcrumbs items={breadcrumbItems} />

      <div className="mx-auto max-w-3xl text-center">
        {post.category && <span className="text-xs uppercase tracking-wide text-primary-dark">{post.category}</span>}
        <h1 className="mt-2">{post.title}</h1>
        <div className="mt-3 flex items-center justify-center gap-2 text-sm text-ink-secondary">
          {post.author_name && <span>{post.author_name}</span>}
          {post.published_at && (
            <span>· {new Date(post.published_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</span>
          )}
          {post.reading_time && <span>· {post.reading_time} min read</span>}
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl gap-10 lg:grid-cols-[1fr_240px]">
        <div className="order-2 lg:order-1">
          <MDXRemote source={post.content} components={makeHeadingComponents()} />

          <div className="mt-12 flex flex-col gap-6 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
            <AuthorBio name={post.author_name} avatar={post.author_avatar} />
            <ShareButtons url={url} title={post.title} />
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <TableOfContents headings={headings} />
        </div>
      </div>

      {related.length > 0 && (
        <div className="mx-auto mt-20 max-w-5xl">
          <h2 className="text-2xl">Related posts</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <BlogCard key={r.id} post={r} />
            ))}
          </div>
        </div>
      )}

      <div className="mt-12 text-center">
        <Link href="/blog" className="btn btn-outline">← Back to Blog</Link>
      </div>
    </article>
  );
}
```

## File: ./app/robots.ts
```ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants/site";


export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin", "/cart", "/checkout", "/orders/", "/wishlist"]
    },
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
```

## File: ./app/checkout/page.tsx
```tsx
"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/lib/context/CartContext";
import { useToast } from "@/lib/context/ToastContext";
import { getClientSessionId } from "@/lib/utils/getClientSessionId";
import { formatPrice } from "@/lib/utils/formatPrice";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, subtotal } = useCart();
  const { showToast } = useToast();
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const items = cart?.cart_items ?? [];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);

    const payload = {
      sessionId: getClientSessionId(),
      customerName: String(form.get("name") ?? ""),
      customerPhone: String(form.get("phone") ?? ""),
      customerEmail: String(form.get("email") ?? "") || undefined,
      address: {
        line1: String(form.get("line1") ?? ""),
        line2: String(form.get("line2") ?? "") || undefined,
        city: String(form.get("city") ?? ""),
        state: String(form.get("state") ?? ""),
        pincode: String(form.get("pincode") ?? "")
      },
      deliveryDate: String(form.get("deliveryDate") ?? "") || undefined,
      giftWrap: form.get("giftWrap") === "on",
      specialInstructions: String(form.get("specialInstructions") ?? "") || undefined
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not place order");

      setFallbackUrl(data.whatsappUrl);
      showToast("Order placed! Opening WhatsApp…");
      window.location.href = data.whatsappUrl;
      // If the redirect is blocked (e.g. desktop popup blocker), the order
      // confirmation link below stays visible as a fallback.
      setTimeout(() => router.push(`/orders/${data.order.id}`), 1500);
    } catch {
      setStatus("error");
    }
  }

  if (items.length === 0 && !fallbackUrl) {
    return (
      <div className="container-page py-20 text-center">
        <h1>Nothing to check out</h1>
        <p className="mt-3 text-ink-secondary">Your cart is empty.</p>
        <Link href="/products" className="btn btn-primary mt-6">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12 md:py-20">
      <h1>Checkout</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="name">Full name</label>
              <input id="name" name="name" required className="input" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="phone">Phone / WhatsApp</label>
              <input id="phone" name="phone" type="tel" required className="input" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="email">Email (optional)</label>
            <input id="email" name="email" type="email" className="input" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="line1">Address</label>
            <input id="line1" name="line1" required placeholder="House / street" className="input" />
          </div>
          <input name="line2" placeholder="Landmark (optional)" className="input" />
          <div className="grid gap-5 sm:grid-cols-3">
            <input name="city" required placeholder="City" className="rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
            <input name="state" required placeholder="State" className="rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
            <input name="pincode" required placeholder="Pincode" className="rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="deliveryDate">Needed by (optional)</label>
              <input id="deliveryDate" name="deliveryDate" type="date" className="input" />
            </div>
            <label className="mt-8 flex items-center gap-2 text-sm">
              <input type="checkbox" name="giftWrap" className="h-5 w-5" /> Gift wrap this order
            </label>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="specialInstructions">Special requests (optional)</label>
            <textarea id="specialInstructions" name="specialInstructions" rows={3} className="input" />
          </div>

          <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full">
            {status === "sending" ? "Placing order…" : "Place Order via WhatsApp"}
          </button>

          {status === "error" && (
            <p className="rounded-md border border-error p-4 text-sm text-error" role="status">
              Something went wrong placing your order — please try again or message us directly on WhatsApp.
            </p>
          )}

          {fallbackUrl && (
            <p className="rounded-md border border-success p-4 text-sm text-success" role="status">
              Order placed — if WhatsApp didn&apos;t open automatically,{" "}
              <a href={fallbackUrl} target="_blank" rel="noopener noreferrer" className="underline">
                tap here to send it
              </a>.
            </p>
          )}
        </form>

        <aside className="h-fit rounded-md border border-border bg-surface p-6 dark:bg-surface-dark">
          <h2 className="text-lg">Order Summary</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between text-ink-secondary">
                <span>{item.products?.name} × {item.quantity}</span>
                <span>{formatPrice((item.products?.price ?? 0) * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-border pt-4 font-num text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
```

## File: ./app/checkout/layout.tsx
```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: true }
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

## File: ./app/about/page.tsx
```tsx
import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import PeacockMotif from "@/components/PeacockMotif";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Our Story",
  description:
    "How Karigari by Radha Rani started at a kitchen table with one crochet hook, and the handmade process behind every piece.",
  path: "/about"
});

const PROCESS_STEPS = [
  {
    title: "The idea",
    text: "Every piece starts as a sketch or a photo reference — a customer's request, a festival coming up, or a color combination that hasn't been tried yet."
  },
  {
    title: "The materials",
    text: "Skin-safe, hypoallergenic acrylic and cotton yarns for toys; pure silk, zari, and cotton for idol dresses and thali cloth. Nothing synthetic touches a newborn's gift."
  },
  {
    title: "The stitching",
    text: "Entirely by hand, in small batches — never machine-knit. A single poshak can take several hours; a full thali set, longer. This is why made-to-order pieces need 7–10 days."
  },
  {
    title: "The finishing",
    text: "Every piece is checked by hand before it ships — loose threads trimmed, seams reinforced, colors checked against the original reference."
  }
];

export default function AboutPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Our Story", path: "/about" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />

      <div className="mx-auto max-w-3xl text-center">
        <span className="text-xs uppercase tracking-wide text-primary-dark">Our Story</span>
        <h1 className="mt-2">Every stitch carries a name, a prayer, or a memory</h1>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl gap-10 md:grid-cols-2 md:items-center">
        <div className="flex aspect-square items-center justify-center rounded-lg bg-gradient-to-br from-surface to-primary-50 p-10">
          <PeacockMotif className="h-full w-full max-w-xs" />
        </div>
        <div>
          <p className="text-ink-secondary">
            Karigari by Radha Rani began at a kitchen table with a single crochet hook and a box
            of leftover wool. What started as toys made for a niece&apos;s baby shower grew, order
            by order, into poshaks stitched for home temples across the country and thali sets
            carried into wedding mandaps.
          </p>
          <blockquote className="mt-6 border-l-2 border-secondary pl-4 font-accent italic text-primary-dark">
            &ldquo;I don&apos;t just sell toys and dresses. I finish the stories people started
            telling me over WhatsApp.&rdquo;
          </blockquote>
          <p className="mt-2 text-sm font-medium text-ink-secondary">— Radha Rani, Founder</p>
          <p className="mt-6 text-ink-secondary">
            Every piece is still cut, dyed, and stitched by hand in small batches — never
            machine-knit, never rushed. If you&apos;ve messaged us on WhatsApp with a request,
            there&apos;s a good chance it became exactly this kind of piece.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-4xl">
        <h2 className="text-center text-2xl">From idea to doorstep</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {PROCESS_STEPS.map((step, i) => (
            <div key={step.title} className="rounded-md border border-border bg-surface p-6 dark:bg-surface-dark">
              <span className="font-num text-sm font-semibold text-secondary-dark">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 text-lg">{step.title}</h3>
              <p className="mt-2 text-sm text-ink-secondary">{step.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-3xl rounded-lg border border-border bg-primary-50 p-8 text-center dark:bg-surface-dark">
        <h2 className="text-xl">Have a question before you order?</h2>
        <p className="mt-2 text-ink-secondary">
          We&apos;re one message away — ask about materials, sizing, or timelines directly.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link href="/contact" className="btn btn-outline">Contact Us</Link>
          <Link href="/custom-orders" className="btn btn-primary">Start a Custom Order</Link>
        </div>
      </div>
    </div>
  );
}
```

## File: ./app/fonts.ts
```ts
import { Cormorant_Garamond, Playfair_Display, Inter, Space_Grotesk } from "next/font/google";

export const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
  display: "swap"
});

export const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-accent",
  display: "swap"
});

export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",
  display: "swap"
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-num",
  display: "swap"
});

export const fontVariables = `${cormorantGaramond.variable} ${playfairDisplay.variable} ${inter.variable} ${spaceGrotesk.variable}`;
```

## File: ./app/returns/page.tsx
```tsx
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Returns Policy",
  description: "Return eligibility for made-to-order and ready-to-ship items from Karigari by Radha Rani.",
  path: "/returns"
});

export default function ReturnsPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Returns", path: "/returns" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />
      <div className="mx-auto max-w-2xl">
        <h1>Returns Policy</h1>
        <div className="mt-8 space-y-6 text-ink-secondary">
          <div>
            <h2 className="text-lg text-ink">Made-to-order &amp; custom items</h2>
            <p className="mt-2">
              Because these pieces are hand-stitched specifically for you after you order —
              poshaks, custom thali sets, personalized designs — they cannot be returned or
              exchanged unless the item arrives damaged or materially different from what was
              confirmed with you on WhatsApp.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Ready-to-ship items</h2>
            <p className="mt-2">
              Ready-to-ship items can be returned within 7 days of delivery if unused, unwashed,
              and in their original condition. Message us on WhatsApp with your order number to
              start a return.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Damaged or incorrect items</h2>
            <p className="mt-2">
              If your order arrives damaged or isn&apos;t what you ordered, message us on
              WhatsApp with photos within 48 hours of delivery and we&apos;ll sort out a
              replacement or refund.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Refunds</h2>
            <p className="mt-2">
              Approved refunds are processed to your original payment method or via UPI, confirmed
              with you directly on WhatsApp.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
```

## File: ./app/products/loading.tsx
```tsx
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
```

## File: ./app/products/page.tsx
```tsx
import Link from "next/link";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import SortSelect from "@/components/SortSelect";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { getRatingSummaries, attachRatings } from "@/lib/api/reviews";

export const metadata = buildMetadata({
  title: "All Products",
  description: "Browse every handmade woolen toy, god idol dress, thali set and crochet accessory — all made to order in small batches.",
  path: "/products"
});

export const revalidate = 3600;

export default async function ProductsPage({
  searchParams
}: {
  searchParams: { category?: string; sort?: string; q?: string };
}) {
  const supabase = createPublicSupabase();
  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");

  let query = supabase.from("products").select("*, categories(*)").eq("in_stock", true);
  if (searchParams.category) {
    const cat = (categories as Category[] | null)?.find((c) => c.slug === searchParams.category);
    if (cat) query = query.eq("category_id", cat.id);
  }
  if (searchParams.q) {
    query = query.or(`name.ilike.%${searchParams.q}%,description.ilike.%${searchParams.q}%`);
  }

  switch (searchParams.sort) {
    case "price-asc":
      query = query.order("price", { ascending: true, nullsFirst: false });
      break;
    case "price-desc":
      query = query.order("price", { ascending: false, nullsFirst: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }
  const { data: products } = await query;

  const productList = (products as Product[] | null) ?? [];
  const ratings = await getRatingSummaries(productList.map((p) => p.id));
  const productsWithRatings = attachRatings(productList, ratings);

  const currentSort = searchParams.sort ?? "";
  // Preserves whichever filters are already active when a new one is applied
  const carryParams = [
    searchParams.category ? `category=${searchParams.category}` : "",
    searchParams.q ? `q=${encodeURIComponent(searchParams.q)}` : ""
  ]
    .filter(Boolean)
    .join("&");
  const categoryQuery = carryParams ? `${carryParams}&` : "";

  return (
    <div className="container-page py-12 md:py-20">
      <h1 className="text-center">All Products</h1>

      {/* Search first, per UX review: users search before they filter/sort */}
      <form className="mx-auto mt-8 flex max-w-md gap-2" action="/products">
        <label className="sr-only" htmlFor="product-search">Search products</label>
        <input
          id="product-search"
          name="q"
          defaultValue={searchParams.q}
          placeholder="Search products…"
          className="w-full rounded-sm border border-border bg-bg px-3 py-2.5 dark:bg-bg-dark"
        />
        {searchParams.category && <input type="hidden" name="category" value={searchParams.category} />}
        {searchParams.sort && <input type="hidden" name="sort" value={searchParams.sort} />}
        <button type="submit" className="btn btn-outline">Search</button>
      </form>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={searchParams.q ? `/products?q=${encodeURIComponent(searchParams.q)}` : "/products"}
          className={`rounded-full border px-4 py-2 text-sm ${
            !searchParams.category ? "border-primary bg-primary text-white" : "border-border"
          }`}
        >
          All
        </Link>
        {(categories as Category[] | null)?.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.slug}${searchParams.q ? `&q=${encodeURIComponent(searchParams.q)}` : ""}`}
            className={`rounded-full border px-4 py-2 text-sm ${
              searchParams.category === cat.slug ? "border-primary bg-primary text-white" : "border-border"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <SortSelect currentSort={currentSort} categoryQuery={categoryQuery} />

      {searchParams.q && (
        <p className="mt-4 text-center text-sm text-ink-secondary">
          {productsWithRatings.length} result{productsWithRatings.length === 1 ? "" : "s"} for &ldquo;{searchParams.q}&rdquo;
        </p>
      )}

      <div className="mt-10">
        <ProductGrid products={productsWithRatings} />
      </div>
    </div>
  );
}
```

## File: ./app/products/[slug]/page.tsx
```tsx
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
```

## File: ./app/global-error.tsx
```tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production, wire this to an error-tracking service (e.g. Sentry).
    // Kept as a comment rather than a console.error so nothing logs to the
    // browser console by default — see README for adding real monitoring.
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <span className="text-4xl" aria-hidden="true">🌸</span>
          <h1 className="mt-4 font-heading text-3xl font-bold">Something went wrong</h1>
          <p className="mt-3 max-w-[50ch] text-gray-600">
            Sorry about that — please try again, or head back to the homepage. If this keeps
            happening, message us on WhatsApp and we&apos;ll sort it out.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              onClick={reset}
              className="inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-lg bg-[#004B49] px-6 font-medium text-white"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-lg border border-gray-300 px-6 font-medium"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
```

## File: ./app/error.tsx
```tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Wire to an error-tracking service (Sentry, etc.) in production.
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="text-4xl" aria-hidden="true">🌸</span>
      <h1 className="mt-4">Something went wrong</h1>
      <p className="mt-3 max-w-[50ch] text-ink-secondary">
        Sorry about that — please try again, or head back to the homepage. If this keeps
        happening, message us on WhatsApp and we&apos;ll sort it out.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button onClick={reset} className="btn btn-primary">Try Again</button>
        <Link href="/" className="btn btn-outline">Back to Home</Link>
      </div>
    </div>
  );
}
```

## File: ./app/globals.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    scroll-behavior: smooth;
    overflow-x: hidden;
  }
  body {
    @apply bg-bg text-ink font-body antialiased dark:bg-bg-dark dark:text-ink-light;
    overflow-x: hidden;
  }
  h1, h2, h3, h4 {
    @apply font-heading font-bold text-ink dark:text-ink-light;
  }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    *, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }
  }
}

@layer components {
  .container-page {
    @apply mx-auto max-w-container px-6;
  }
  .btn {
    @apply inline-flex min-h-[48px] min-w-[120px] items-center justify-center gap-2 rounded-sm px-6 font-medium transition hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark disabled:pointer-events-none disabled:opacity-60 disabled:hover:scale-100;
  }
  .btn-primary {
    @apply bg-primary text-white shadow-sm hover:bg-primary-dark hover:shadow-md;
  }
  .btn-outline {
    @apply border border-border bg-transparent text-ink hover:border-primary-dark hover:text-primary-dark dark:text-ink-light;
  }
  .input {
    @apply w-full rounded-sm border border-border bg-bg px-3 py-3 transition dark:bg-bg-dark;
    @apply focus:border-primary focus:outline focus:outline-2 focus:outline-primary/40;
    @apply disabled:cursor-not-allowed disabled:opacity-60;
  }
  .input-error {
    @apply border-error focus:border-error focus:outline-error/40;
  }
}
```

## File: ./app/cart/page.tsx
```tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { formatPrice } from "@/lib/utils/formatPrice";
import CartItemSkeleton from "@/components/skeletons/CartItemSkeleton";
import EmptyState from "@/components/EmptyState";

export default function CartPage() {
  const { cart, loading, updateQuantity, removeItem, subtotal } = useCart();
  const items = cart?.cart_items ?? [];

  if (loading) {
    return (
      <div className="container-page space-y-4 py-12 md:py-20">
        <div className="mx-auto h-8 w-40 animate-pulse rounded bg-surface-hover" />
        {Array.from({ length: 3 }).map((_, i) => (
          <CartItemSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title="Your cart is empty"
          description="Nothing here yet — go find something handmade."
          actionLabel="Continue Shopping"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-12 md:py-20">
      <h1>Your Cart</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <ul className="space-y-6">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex gap-4 rounded-md border border-border bg-surface p-4 dark:bg-surface-dark"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-surface-hover">
                {item.products?.images[0] && (
                  <Image
                    src={item.products.images[0]}
                    alt={item.products.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col">
                <p className="font-heading text-lg">{item.products?.name}</p>
                <p className="text-sm text-ink-secondary">{formatPrice(item.products?.price ?? null)}</p>
                <div className="mt-auto flex items-center gap-4">
                  <div className="flex h-11 items-center rounded-full border border-border">
                    <button
                      className="h-full w-11"
                      aria-label={`Decrease quantity of ${item.products?.name}`}
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <button
                      className="h-full w-11"
                      aria-label={`Increase quantity of ${item.products?.name}`}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <button className="text-sm text-error underline" onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-num font-semibold">
                {formatPrice((item.products?.price ?? 0) * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-md border border-border bg-surface p-6 dark:bg-surface-dark">
          <h2 className="text-lg">Order Summary</h2>
          <div className="mt-4 flex justify-between text-sm text-ink-secondary">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-2 text-xs text-ink-secondary">
            Shipping is confirmed with you directly on WhatsApp based on your location.
          </p>
          <div className="mt-4 flex justify-between border-t border-border pt-4 font-num text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <Link href="/checkout" className="btn btn-primary mt-6 w-full">
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
```

## File: ./app/cart/layout.tsx
```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart",
  robots: { index: false, follow: true }
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

## File: ./app/page.tsx
```tsx
import Link from "next/link";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import PeacockMotif from "@/components/PeacockMotif";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { getRatingSummaries, attachRatings } from "@/lib/api/reviews";
import NewsletterForm from "@/components/NewsletterForm";
import { Sparkles, Truck, Heart } from "lucide-react";

export const metadata = buildMetadata({
  title: "Handmade Woolen Toys, God Idol Dresses & Pooja Thalis",
  description:
    "Premium handmade woolen toys, Laddu Gopal & Radha Krishna idol dresses, pooja thali sets, crochet accessories & tote bags — crafted with devotion in India.",
  path: "/"
});

export const revalidate = 3600; // ISR: re-fetch from Supabase at most once an hour

export default async function HomePage() {
  const supabase = createPublicSupabase();

  const [{ data: categories }, { data: featured }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase
      .from("products")
      .select("*, categories(*)")
      .eq("is_featured", true)
      .limit(8)
  ]);

  const featuredProducts = (featured as Product[] | null) ?? [];
  const ratings = await getRatingSummaries(featuredProducts.map((p) => p.id));
  const featuredWithRatings = attachRatings(featuredProducts, ratings);

  return (
    <>
      <section className="border-b border-border px-6 py-16 md:py-24">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="mb-2 block font-accent uppercase tracking-wide text-primary-dark">
              Handmade in India, since the first stitch
            </span>
            <h1 className="text-4xl leading-tight md:text-6xl">
              Handmade with Love,
              <br />
              Crafted with Devotion.
            </h1>
            <p className="mt-5 max-w-[46ch] text-lg text-ink-secondary">
              Woolen toys soft enough for a newborn&apos;s grip, silk poshaks fit for Laddu Gopal, and
              pooja thalis that carry a family&apos;s tradition forward.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/products" className="btn btn-primary">Explore Products</Link>
              <Link href="/custom-orders" className="btn btn-outline">Start a Custom Order</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles size={16} className="text-primary-dark" aria-hidden="true" /> 100% Handmade
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Heart size={16} className="text-primary-dark" aria-hidden="true" /> Made to Order
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck size={16} className="text-primary-dark" aria-hidden="true" /> Pan-India Shipping
              </span>
            </div>
          </div>
          <div className="flex aspect-[4/5] items-center justify-center rounded-xl bg-gradient-to-br from-surface to-primary-50 p-12 shadow-xl">
            <PeacockMotif className="h-full w-full max-w-sm" />
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <h2 className="text-center">Shop by category</h2>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(categories as Category[] | null)?.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="rounded-md border border-border bg-surface p-6 text-center transition hover:-translate-y-1 hover:shadow-md dark:bg-surface-dark"
            >
              <span className="mb-2 block text-3xl" aria-hidden="true">{cat.emoji}</span>
              <h3 className="text-lg">{cat.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 dark:bg-surface-dark md:py-24">
        <div className="container-page">
          <h2 className="text-center">Bestsellers &amp; new arrivals</h2>
          <div className="mt-10">
            <ProductGrid products={featuredWithRatings} />
          </div>
          <div className="mt-10 text-center">
            <Link href="/products" className="btn btn-outline">View all products</Link>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-page">
          <h2 className="text-center">Why Karigari by Radha Rani</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            <div className="text-center">
              <Sparkles size={28} className="mx-auto text-primary-dark" aria-hidden="true" />
              <h3 className="mt-3 text-lg">100% Handmade</h3>
              <p className="mt-2 text-sm text-ink-secondary">
                Every piece is cut, dyed, and stitched by hand in small batches — never machine-knit.
              </p>
            </div>
            <div className="text-center">
              <Heart size={28} className="mx-auto text-primary-dark" aria-hidden="true" />
              <h3 className="mt-3 text-lg">Made to Order</h3>
              <p className="mt-2 text-sm text-ink-secondary">
                Custom colors, sizes, and names stitched in — a quote back within 48 hours.
              </p>
            </div>
            <div className="text-center">
              <Truck size={28} className="mx-auto text-primary-dark" aria-hidden="true" />
              <h3 className="mt-3 text-lg">Shipped Pan-India</h3>
              <p className="mt-2 text-sm text-ink-secondary">
                From our workshop to your door, with delivery timelines confirmed on WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-primary-50 py-16 dark:bg-surface-dark md:py-24">
        <div className="container-page text-center">
          <h2>Get new collections before they sell out</h2>
          <p className="mx-auto mt-2 max-w-[50ch] text-ink-secondary">
            Festival pieces are made in small batches — subscribers hear first.
          </p>
          <div className="mt-6">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
```

## File: ./app/custom-orders/page.tsx
```tsx
"use client";

import { useState, type FormEvent } from "react";

export default function CustomOrdersPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/custom-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="container-page grid gap-10 py-12 md:grid-cols-2 md:py-20">
      <div>
        <h1>Have a design in mind?</h1>
        <p className="mt-4 text-ink-secondary">
          Tell us the occasion, the colours, the name you want stitched in — we&apos;ll turn it into a
          quote within 48 hours. Custom pieces take 7–10 days to make once confirmed.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-surface p-8 dark:bg-surface-dark">
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="name">Full name</label>
          <input id="name" name="name" required className="input" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="phone">Phone / WhatsApp</label>
          <input id="phone" name="phone" type="tel" required className="input" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="productType">Product type</label>
          <select id="productType" name="productType" className="input">
            <option>Woolen Toy</option>
            <option>God Idol Dress</option>
            <option>Pooja Thali</option>
            <option>Festival Décor</option>
            <option>Crochet Accessory</option>
            <option>Something else</option>
          </select>
        </div>
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="description">Describe your idea</label>
          <textarea id="description" name="description" rows={4} required className="input" />
        </div>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full">
          {status === "sending" ? "Sending…" : "Send Inquiry"}
        </button>
        {status === "sent" && (
          <p className="mt-4 rounded-md border border-success p-4 text-success" role="status">
            ✓ Thank you — we&apos;ll reply with a quote within 48 hours.
          </p>
        )}
        {status === "error" && (
          <p className="mt-4 rounded-md border border-error p-4 text-error" role="status">
            Something went wrong — please try WhatsApp instead.
          </p>
        )}
      </form>
    </div>
  );
}
```

## File: ./app/not-found.tsx
```tsx
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true }
};

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="text-4xl" aria-hidden="true">🧶</span>
      <h1 className="mt-4">Page Not Found</h1>
      <p className="mt-3 max-w-[50ch] text-ink-secondary">
        The page you&apos;re looking for might have been moved, sold out, or never existed. Let&apos;s
        get you back to something handmade.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn btn-primary">Back to Home</Link>
        <Link href="/products" className="btn btn-outline">Browse Products</Link>
      </div>
    </div>
  );
}
```

## File: ./app/contact/page.tsx
```tsx
"use client";

import { useState, type FormEvent } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="container-page grid gap-10 py-12 md:grid-cols-2 md:py-20">
      <div>
        <h1>Questions before you order?</h1>
        <p className="mt-4 text-ink-secondary">
          Message us on WhatsApp for the fastest reply, or use the form and we&apos;ll email you back
          within one business day.
        </p>
        <p className="mt-6">✉️ hello@karigaribyradharani.in</p>
      </div>
      <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-surface p-8 dark:bg-surface-dark">
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="name">Name</label>
          <input id="name" name="name" required className="input" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="subject">Subject</label>
          <input id="subject" name="subject" className="input" />
        </div>
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="message">Message</label>
          <textarea id="message" name="message" rows={4} required className="input" />
        </div>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full">
          {status === "sending" ? "Sending…" : "Send Message"}
        </button>
        {status === "sent" && (
          <p className="mt-4 rounded-md border border-success p-4 text-success" role="status">
            ✓ Thanks for reaching out — we&apos;ll reply within one business day.
          </p>
        )}
        {status === "error" && (
          <p className="mt-4 rounded-md border border-error p-4 text-error" role="status">
            Something went wrong — please try WhatsApp instead.
          </p>
        )}
      </form>
    </div>
  );
}
```

## File: ./app/api/newsletter/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  email: z.string().email(),
  source: z.string().max(40).optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase
    .from("newsletter_subscribers")
    .upsert({ email: parsed.data.email, source: parsed.data.source ?? "website" }, { onConflict: "email" });

  if (error) {
    return NextResponse.json({ error: "Could not subscribe" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
```

## File: ./app/api/reviews/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getReviewsForProduct, createReview } from "@/lib/api/reviews";

const postSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().min(1).max(120),
  rating: z.number().int().min(1).max(5),
  text: z.string().min(1).max(1000)
});

export async function GET(request: Request) {
  const productId = new URL(request.url).searchParams.get("productId");
  if (!productId) {
    return NextResponse.json({ error: "Missing productId" }, { status: 400 });
  }

  try {
    const result = await getReviewsForProduct(productId);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Could not load reviews" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    await createReview(parsed.data);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not save review" }, { status: 500 });
  }
}
```

## File: ./app/api/cart/clear/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { clearCart } from "@/lib/api/cart";

const schema = z.object({ sessionId: z.string() });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const cart = await clearCart(parsed.data.sessionId);
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not clear cart" }, { status: 500 });
  }
}
```

## File: ./app/api/cart/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { getCart, addOrUpdateCartItem, removeCartItem } from "@/lib/api/cart";

const addSchema = z.object({
  sessionId: z.string(),
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(50),
  variant: z.object({ color: z.string().optional(), size: z.string().optional() }).optional()
});

const removeSchema = z.object({
  sessionId: z.string(),
  cartItemId: z.string().uuid()
});

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!isValidSessionId(sessionId)) {
    return NextResponse.json({ error: "Missing or invalid sessionId" }, { status: 400 });
  }

  try {
    const cart = await getCart(sessionId);
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not load cart" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = addSchema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const cart = await addOrUpdateCartItem(
      parsed.data.sessionId,
      parsed.data.productId,
      parsed.data.quantity,
      parsed.data.variant
    );
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not update cart" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = removeSchema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const cart = await removeCartItem(parsed.data.sessionId, parsed.data.cartItemId);
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not remove item" }, { status: 500 });
  }
}
```

## File: ./app/api/custom-orders/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z.string().min(6).max(20),
  productType: z.string().max(80).optional(),
  description: z.string().min(1).max(2000),
  budget: z.coerce.number().optional(),
  neededBy: z.string().optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase.from("inquiries").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    product_type: parsed.data.productType,
    description: parsed.data.description,
    budget: parsed.data.budget,
    needed_by: parsed.data.neededBy || null
  });

  if (error) {
    return NextResponse.json({ error: "Could not save inquiry" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
```

## File: ./app/api/contact/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(2000)
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase.from("contact_messages").insert(parsed.data);

  if (error) {
    return NextResponse.json({ error: "Could not save message" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
```

## File: ./app/api/orders/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { createOrderFromCart } from "@/lib/api/orders";

const schema = z.object({
  sessionId: z.string(),
  customerName: z.string().min(1).max(120),
  customerPhone: z.string().min(6).max(20),
  customerEmail: z.string().email().optional(),
  address: z
    .object({
      line1: z.string().min(1),
      line2: z.string().optional(),
      city: z.string().min(1),
      state: z.string().min(1),
      pincode: z.string().min(4).max(10)
    })
    .optional(),
  deliveryDate: z.string().optional(),
  giftWrap: z.boolean().optional(),
  specialInstructions: z.string().max(1000).optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const { order, whatsappUrl } = await createOrderFromCart(parsed.data);
    return NextResponse.json({ order, whatsappUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
```

## File: ./app/api/orders/[id]/route.ts
```ts
import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/api/orders";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const order = await getOrderById(params.id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ order });
}
```

## File: ./app/api/wishlist/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { getWishlist, toggleWishlistItem } from "@/lib/api/wishlist";

const schema = z.object({ sessionId: z.string(), productId: z.string().uuid() });

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!isValidSessionId(sessionId)) {
    return NextResponse.json({ error: "Missing or invalid sessionId" }, { status: 400 });
  }

  try {
    const items = await getWishlist(sessionId);
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Could not load wishlist" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const result = await toggleWishlistItem(parsed.data.sessionId, parsed.data.productId);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Could not update wishlist" }, { status: 500 });
  }
}
```

## File: ./app/api/admin/newsletter/route.ts
```ts
import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load subscribers" }, { status: 500 });
  return NextResponse.json({ subscribers: data });
}
```

## File: ./app/api/admin/orders/route.ts
```ts
import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load orders" }, { status: 500 });
  return NextResponse.json({ orders: data });
}
```

## File: ./app/api/admin/orders/[id]/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  status: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"])
});

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("id", params.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Could not update order" }, { status: 500 });
  }

  return NextResponse.json({ order: data });
}
```

## File: ./app/api/admin/stats/route.ts
```ts
import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();

  const [orders, inquiries, subscribers, pendingOrders] = await Promise.all([
    supabase.from("orders").select("id, total", { count: "exact" }),
    supabase.from("inquiries").select("id", { count: "exact", head: true }),
    supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending")
  ]);

  const totalRevenue = (orders.data ?? []).reduce((sum, o) => sum + Number(o.total ?? 0), 0);

  return NextResponse.json({
    totalOrders: orders.count ?? 0,
    pendingOrders: pendingOrders.count ?? 0,
    totalRevenue,
    totalInquiries: inquiries.count ?? 0,
    newsletterSubscribers: subscribers.count ?? 0
  });
}
```

## File: ./app/api/admin/inquiries/route.ts
```ts
import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load inquiries" }, { status: 500 });
  return NextResponse.json({ inquiries: data });
}
```

## File: ./app/terms/page.tsx
```tsx
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions",
  description: "Terms of use and ordering for Karigari by Radha Rani.",
  path: "/terms"
});

export default function TermsPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />
      <div className="mx-auto max-w-2xl">
        <h1>Terms &amp; Conditions</h1>
        <div className="mt-8 space-y-6 text-ink-secondary">
          <p>Last updated: 2026</p>
          <div>
            <h2 className="text-lg text-ink">Orders</h2>
            <p className="mt-2">
              Adding an item to your cart or submitting a custom-order request does not guarantee
              availability. Every order is confirmed with you directly on WhatsApp — pricing,
              timeline, and details are finalized at that point, not at checkout.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Pricing</h2>
            <p className="mt-2">
              Prices are listed in Indian Rupees (₹) and may change without notice. Made-to-order
              and custom pieces are priced individually and confirmed via quote before production
              begins.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Custom &amp; made-to-order pieces</h2>
            <p className="mt-2">
              Custom designs are made based on the details and references you provide. Minor
              natural variation in handmade items (color, texture, exact sizing) is expected and
              is part of what makes each piece handmade, not a defect.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Intellectual property</h2>
            <p className="mt-2">
              Product designs, photography, and site content belong to Karigari by Radha Rani and
              may not be reproduced or resold without permission.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Limitation of liability</h2>
            <p className="mt-2">
              We aren&apos;t liable for delays caused by circumstances outside our control,
              including courier delays. Our liability for any order is limited to the amount paid
              for that order.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Governing law</h2>
            <p className="mt-2">These terms are governed by the laws of India.</p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Contact</h2>
            <p className="mt-2">
              Questions about these terms can be sent via our{" "}
              <a href="/contact" className="text-primary-dark underline">Contact page</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
```

## File: ./app/privacy/page.tsx
```tsx
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "What information Karigari by Radha Rani collects and how it's used.",
  path: "/privacy"
});

export default function PrivacyPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />
      <div className="mx-auto max-w-2xl">
        <h1>Privacy Policy</h1>
        <div className="mt-8 space-y-6 text-ink-secondary">
          <p>Last updated: 2026</p>
          <div>
            <h2 className="text-lg text-ink">What we collect</h2>
            <p className="mt-2">
              When you place an order, submit a custom-order request, contact us, or subscribe to
              our newsletter, we collect the information you provide — typically your name, email,
              phone number, and delivery address. Browsing your cart and wishlist uses an
              anonymous session identifier stored in your browser; we don&apos;t require an
              account or login to shop.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">How we use it</h2>
            <p className="mt-2">
              We use your information to process and confirm orders (primarily over WhatsApp), to
              respond to inquiries, and — only if you&apos;ve subscribed — to send updates about
              new collections. We don&apos;t sell or rent your information to third parties.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Where it&apos;s stored</h2>
            <p className="mt-2">
              Order, contact, and subscriber data is stored with our database provider, Supabase.
              We take reasonable technical measures to protect it, but no online system is
              completely immune to security risk.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">WhatsApp</h2>
            <p className="mt-2">
              Order confirmations and customer support happen over WhatsApp, which is operated by
              Meta and subject to WhatsApp&apos;s own privacy policy for message handling.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Your choices</h2>
            <p className="mt-2">
              You can unsubscribe from marketing emails at any time, and can request that we
              delete your contact information by messaging us on WhatsApp or emailing us directly.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Questions</h2>
            <p className="mt-2">
              Reach out via our <a href="/contact" className="text-primary-dark underline">Contact page</a> with
              any privacy questions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
```

## File: ./app/layout.tsx
```tsx
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/lib/context/CartContext";
import { WishlistProvider } from "@/lib/context/WishlistContext";
import { ToastProvider } from "@/lib/context/ToastContext";
import { organizationSchema, websiteSchema } from "@/lib/seo/schema";
import { SITE_URL, SITE_NAME } from "@/lib/constants/site";
import { fontVariables } from "./fonts";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Karigari by Radha Rani 🌸 | Handmade Woolen Toys, God Idol Dresses & Pooja Thalis",
    template: "%s | Karigari by Radha Rani"
  },
  description:
    "Premium handmade woolen toys, god idol dresses, pooja thali sets, festival gifts and crochet accessories — crafted with devotion in India.",
  keywords: [
    "handmade woolen toys India",
    "crochet toys online",
    "god idol dresses",
    "Laddu Gopal dress",
    "pooja thali decoration",
    "handmade gifts India"
  ],
  icons: { icon: "/favicon/favicon.ico", apple: "/favicon/apple-touch-icon.png" },
  openGraph: {
    title: SITE_NAME,
    description: "Handmade with Love, Crafted with Devotion — premium handmade woolen toys, god idol dresses and pooja thalis, made in India.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: "Handmade with Love, Crafted with Devotion."
  },
  // Fill these in via env vars once you've registered with each tool — see
  // README §10 "Technical SEO — Complete Setup Checklist". Leaving them
  // unset just omits the meta tag, it won't break the build.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined
  }
};

export const viewport = {
  themeColor: "#004B49"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema()) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-[400] focus:bg-secondary focus:px-4 focus:py-2"
        >
          Skip to main content
        </a>
        <ToastProvider>
          <CartProvider>
            <WishlistProvider>
              <Navbar />
              <main id="main">{children}</main>
              <Footer />
              <WhatsAppButton />
              <CartDrawer />
            </WishlistProvider>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
```

## File: ./app/orders/[id]/page.tsx
```tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getOrderById } from "@/lib/api/orders";
import { formatPrice } from "@/lib/utils/formatPrice";
import { buildWhatsAppLink } from "@/lib/constants/site";

export const metadata: Metadata = { title: "Order Confirmation", robots: { index: false } };

export default async function OrderConfirmationPage({ params }: { params: { id: string } }) {
  const order = await getOrderById(params.id);
  if (!order) notFound();

  const whatsappUrl = order.whatsapp_message ? buildWhatsAppLink(order.whatsapp_message) : null;

  return (
    <div className="container-page py-16 text-center md:py-24">
      <span className="text-4xl">🌸</span>
      <h1 className="mt-4">Thank you, {order.customer_name}!</h1>
      <p className="mt-2 text-ink-secondary">
        Order <strong>#{order.id.slice(0, 8).toUpperCase()}</strong> has been received.
      </p>

      <div className="mx-auto mt-8 max-w-md rounded-md border border-border bg-surface p-6 text-left dark:bg-surface-dark">
        <ul className="space-y-2 text-sm">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between">
              <span>{item.name} × {item.quantity}</span>
              <span>{item.price ? formatPrice(item.price * item.quantity) : "Custom Quote"}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-border pt-4 font-num font-semibold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      {whatsappUrl && (
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-8">
          Confirm on WhatsApp
        </a>
      )}
      <p className="mt-4 text-sm text-ink-secondary">
        We&apos;ll confirm your order and delivery timeline with you over WhatsApp.
      </p>
    </div>
  );
}
```

## File: ./app/shipping/page.tsx
```tsx
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Shipping Policy",
  description: "Delivery timelines, shipping areas, and order tracking for Karigari by Radha Rani.",
  path: "/shipping"
});

export default function ShippingPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Shipping", path: "/shipping" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <Breadcrumbs items={breadcrumbItems} />
      <div className="mx-auto max-w-2xl">
        <h1>Shipping Policy</h1>
        <div className="mt-8 space-y-6 text-ink-secondary">
          <p>
            We currently ship pan-India. Every order is confirmed with you directly on WhatsApp,
            including the exact delivery timeline for your pincode, before it ships.
          </p>
          <div>
            <h2 className="text-lg text-ink">Production time</h2>
            <p className="mt-2">
              Ready-to-ship items are dispatched within 1–2 business days of order confirmation.
              Made-to-order pieces (poshaks, custom thali sets, personalized items) are
              hand-stitched after you order and typically take 7–10 days before they ship — this
              is production time, separate from transit time.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Transit time</h2>
            <p className="mt-2">
              Once dispatched, delivery typically takes 3–7 business days depending on your
              location. You&apos;ll receive a tracking update on WhatsApp once your order ships.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Shipping charges</h2>
            <p className="mt-2">
              Shipping charges, if any, are confirmed with you on WhatsApp before your order is
              finalized — there are no hidden charges added after confirmation.
            </p>
          </div>
          <div>
            <h2 className="text-lg text-ink">Questions about your order</h2>
            <p className="mt-2">
              Message us on WhatsApp any time with your order details and we&apos;ll get you an
              update directly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
```

## File: ./app/lookbook/page.tsx
```tsx
import Link from "next/link";
import Image from "next/image";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Lookbook",
  description: "A gallery of Karigari by Radha Rani pieces in the wild — for inspiration and gifting ideas.",
  path: "/lookbook"
});

export const revalidate = 3600;

export default async function LookbookPage() {
  const supabase = createPublicSupabase();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("in_stock", true)
    .order("created_at", { ascending: false });

  const withImages = ((products as Product[] | null) ?? []).filter((p) => p.images.length > 0);

  return (
    <div className="container-page py-12 md:py-20">
      <div className="text-center">
        <h1>Lookbook</h1>
        <p className="mx-auto mt-3 max-w-[60ch] text-ink-secondary">
          A closer look at the pieces — tap anything you love to see the product.
        </p>
      </div>

      {withImages.length === 0 ? (
        <p className="mt-16 text-center text-ink-secondary">
          Photos are on their way — check back soon, or browse the{" "}
          <Link href="/products" className="underline">
            full catalog
          </Link>{" "}
          in the meantime.
        </p>
      ) : (
        <div className="mt-10 columns-2 gap-4 sm:columns-3 lg:columns-4">
          {withImages.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group relative mb-4 block break-inside-avoid overflow-hidden rounded-md border border-border bg-gradient-to-br from-surface-hover to-primary-50"
            >
              <Image
                src={product.images[0]!}
                alt={product.name}
                width={400}
                height={400}
                sizes="(max-width: 768px) 50vw, 25vw"
                className="w-full object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 translate-y-full bg-bg/90 p-3 text-sm font-medium transition-transform group-hover:translate-y-0 dark:bg-bg-dark/90">
                {product.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
```

## File: ./app/wishlist/page.tsx
```tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useCart } from "@/lib/context/CartContext";
import { formatPrice } from "@/lib/utils/formatPrice";
import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";
import EmptyState from "@/components/EmptyState";

export default function WishlistPage() {
  const { items, loading, toggle } = useWishlist();
  const { addItem } = useCart();

  if (loading) {
    return (
      <div className="container-page py-12 md:py-20">
        <div className="mx-auto h-8 w-48 animate-pulse rounded bg-surface-hover" />
        <div className="mt-10">
          <ProductGridSkeleton count={4} />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart on anything you love to save it here."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-12 md:py-20">
      <h1>Your Wishlist</h1>
      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => {
          const product = item.products;
          if (!product) return null;
          const isCartable = product.pricing_model === "fixed" && product.in_stock;

          return (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-md border border-border bg-surface shadow-sm dark:bg-surface-dark"
            >
              <div className="relative aspect-square bg-gradient-to-br from-surface-hover to-primary-50">
                <Link href={`/products/${product.slug}`}>
                  {product.images[0] && (
                    <Image src={product.images[0]} alt={product.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => toggle(product.id)}
                  aria-label="Remove from wishlist"
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg/90 dark:bg-bg-dark/90"
                >
                  <Heart size={18} className="fill-accent text-accent" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <Link href={`/products/${product.slug}`}>
                  <h3 className="font-heading text-lg font-semibold">{product.name}</h3>
                </Link>
                <span className="mt-auto font-num font-semibold">
                  {product.pricing_model === "custom_quote" ? "Custom Quote" : formatPrice(product.price)}
                </span>
                {isCartable ? (
                  <button type="button" onClick={() => addItem(product.id, 1)} className="btn btn-primary mt-2 w-full">
                    Add to Cart
                  </button>
                ) : (
                  <Link href={`/products/${product.slug}`} className="btn btn-outline mt-2 w-full">
                    View Details
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
```

## File: ./app/wishlist/layout.tsx
```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Wishlist",
  robots: { index: false, follow: true }
};

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

## File: ./app/sitemap.ts
```ts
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
```

## File: ./app/categories/[slug]/page.tsx
```tsx
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import Breadcrumbs from "@/components/Breadcrumbs";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema } from "@/lib/seo/schema";
import { getRatingSummaries, attachRatings } from "@/lib/api/reviews";

export const revalidate = 3600;

// Wrapped in cache() — called from both generateMetadata and the page
// component; without memoization that's two identical queries per request.
const getCategory = cache(async (slug: string): Promise<Category | null> => {
  const supabase = createPublicSupabase();
  const { data } = await supabase.from("categories").select("*").eq("slug", slug).single();
  return data as Category | null;
});

export async function generateStaticParams() {
  const supabase = createPublicSupabase();
  const { data } = await supabase.from("categories").select("slug");
  return (data ?? []).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const category = await getCategory(params.slug);
  if (!category) return {};
  return buildMetadata({
    title: category.name,
    description: category.description ?? `Shop handmade ${category.name} from Karigari by Radha Rani.`,
    path: `/categories/${category.slug}`
  });
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = await getCategory(params.slug);
  if (!category) notFound();

  const supabase = createPublicSupabase();
  const { data: products } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("category_id", category.id)
    .eq("in_stock", true);

  const productList = (products as Product[] | null) ?? [];
  const ratings = await getRatingSummaries(productList.map((p) => p.id));
  const productsWithRatings = attachRatings(productList, ratings);

  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: category.name, path: `/categories/${category.slug}` }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbItems)) }}
      />
      <Breadcrumbs items={breadcrumbItems} />
      <h1 className="text-center">{category.name}</h1>
      {category.description && (
        <p className="mx-auto mt-3 max-w-[60ch] text-center text-ink-secondary">{category.description}</p>
      )}
      <div className="mt-10">
        <ProductGrid products={productsWithRatings} />
      </div>
    </div>
  );
}
```

## File: ./app/admin/page.tsx
```tsx
"use client";

import { useState } from "react";
import { AdminAuthProvider, useAdminAuth } from "@/lib/context/AdminAuthContext";
import AdminLogin from "@/components/admin/AdminLogin";
import StatsOverview from "@/components/admin/StatsOverview";
import OrdersTab from "@/components/admin/OrdersTab";
import InquiriesTab from "@/components/admin/InquiriesTab";
import NewsletterTab from "@/components/admin/NewsletterTab";

const TABS = ["Overview", "Orders", "Inquiries", "Newsletter"] as const;
type Tab = (typeof TABS)[number];

function Dashboard() {
  const { logout } = useAdminAuth();
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className="container-page py-10 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Admin Dashboard</h1>
        <button onClick={logout} className="btn btn-outline">Log Out</button>
      </div>

      <div className="mt-6 mb-8">
        <StatsOverview />
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${
              tab === t ? "border-primary text-primary-dark" : "border-transparent text-ink-secondary"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "Overview" && (
          <p className="text-ink-secondary">
            Use the tabs above to review orders, custom-order inquiries, and newsletter subscribers.
          </p>
        )}
        {tab === "Orders" && <OrdersTab />}
        {tab === "Inquiries" && <InquiriesTab />}
        {tab === "Newsletter" && <NewsletterTab />}
      </div>
    </div>
  );
}

function AdminGate() {
  const { authenticated, checking } = useAdminAuth();

  if (checking) {
    return <div className="container-page py-20 text-center text-ink-secondary">Checking session…</div>;
  }
  return authenticated ? <Dashboard /> : <AdminLogin />;
}

export default function AdminPage() {
  return (
    <AdminAuthProvider>
      <AdminGate />
    </AdminAuthProvider>
  );
}
```

## File: ./app/admin/layout.tsx
```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false }
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

## File: ./app/faqs/page.tsx
```tsx
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { faqSchema } from "@/lib/seo/schema";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = buildMetadata({
  title: "Frequently Asked Questions",
  description: "Answers on made-to-order timelines, custom designs, materials, returns, and how to place an order.",
  path: "/faqs"
});

const FAQS = [
  {
    question: "How long does a made-to-order piece take?",
    answer:
      "Every made-to-order piece is hand-crafted after you order, so please allow 7 to 10 days for production before it ships."
  },
  {
    question: "Can I get a fully custom design?",
    answer:
      "Yes — share your idea through the Custom Orders form or WhatsApp, and you'll receive a quote within 48 hours."
  },
  {
    question: "What materials are used?",
    answer:
      "We use soft, skin-safe acrylic and cotton yarns for toys, and pure silk, zari, and cotton for idol dresses and thali cloth."
  },
  {
    question: "Can I return a made-to-order or festival item?",
    answer:
      "Because these pieces are made specifically for you, made-to-order and festival items cannot be returned. Ready-to-ship items follow our standard return window."
  },
  {
    question: "How do I place an order?",
    answer:
      "WhatsApp is our primary ordering channel — tap the WhatsApp button on any page and we'll confirm details, pricing, and timeline with you directly. You can also add fixed-price items to the cart and check out, which also ends with a WhatsApp confirmation."
  },
  {
    question: "Do you ship pan-India?",
    answer:
      "Yes. Delivery timelines depend on your location and are confirmed with you directly on WhatsApp after an order is placed."
  }
] as const;

export default function FAQsPage() {
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "FAQs", path: "/faqs" }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(FAQS.map((f) => ({ question: f.question, answer: f.answer })))) }}
      />
      <Breadcrumbs items={breadcrumbItems} />

      <div className="mx-auto max-w-2xl">
        <h1 className="text-center">Frequently Asked Questions</h1>
        <div className="mt-10">
          {FAQS.map((faq) => (
            <details key={faq.question} className="border-b border-border py-5">
              <summary className="cursor-pointer list-none font-heading text-lg font-semibold marker:content-none">
                {faq.question}
              </summary>
              <p className="mt-3 text-ink-secondary">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
```

## File: ./app/gift-finder/loading.tsx
```tsx
import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";

export default function Loading() {
  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto h-10 w-56 animate-pulse rounded bg-surface-hover" />
      <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[70px] animate-pulse rounded-sm bg-surface-hover" />
        ))}
      </div>
      <div className="mt-12">
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}
```

## File: ./app/gift-finder/page.tsx
```tsx
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import type { Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { itemListSchema } from "@/lib/seo/schema";
import { OCCASIONS, RECIPIENTS, FESTIVALS, BUDGETS } from "@/lib/constants/giftFinder";

export const metadata = buildMetadata({
  title: "Gift Finder — Find the Perfect Handmade Gift",
  description: "Filter by occasion, recipient, festival and budget to find the right handmade gift from Karigari by Radha Rani.",
  path: "/gift-finder"
});

export const revalidate = 3600;

interface GiftFinderSearchParams {
  occasion?: string;
  recipient?: string;
  festival?: string;
  budget?: string;
}

export default async function GiftFinderPage({
  searchParams
}: {
  searchParams: GiftFinderSearchParams;
}) {
  const supabase = createPublicSupabase();
  let query = supabase.from("products").select("*, categories(*)").eq("in_stock", true);

  const activeTags = [searchParams.occasion, searchParams.recipient, searchParams.festival].filter(
    Boolean
  ) as string[];
  for (const tag of activeTags) {
    query = query.contains("tags", [tag]);
  }

  const budget = BUDGETS.find((b) => b.value === searchParams.budget);
  if (budget) {
    if (budget.min !== undefined) query = query.gte("price", budget.min);
    if (budget.max !== undefined) query = query.lte("price", budget.max);
  }

  const hasFilters = activeTags.length > 0 || Boolean(budget);
  const { data: products } = hasFilters
    ? await query
    : { data: [] as Product[] }; // don't dump the whole catalog before a filter is chosen

  return (
    <div className="container-page py-12 md:py-20">
      <div className="text-center">
        <h1>Gift Finder</h1>
        <p className="mx-auto mt-3 max-w-[60ch] text-ink-secondary">
          Tell us who it&apos;s for and what the occasion is — we&apos;ll narrow it down.
        </p>
      </div>

      <form className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4" action="/gift-finder">
        <FilterSelect name="occasion" label="Occasion" options={OCCASIONS} defaultValue={searchParams.occasion} />
        <FilterSelect name="recipient" label="Recipient" options={RECIPIENTS} defaultValue={searchParams.recipient} />
        <FilterSelect name="festival" label="Festival" options={FESTIVALS} defaultValue={searchParams.festival} />
        <FilterSelect name="budget" label="Budget" options={BUDGETS} defaultValue={searchParams.budget} />
        <button type="submit" className="btn btn-primary sm:col-span-2 lg:col-span-4">
          Find Gifts
        </button>
      </form>

      <div className="mt-12">
        {!hasFilters ? (
          <p className="text-center text-ink-secondary">
            Choose at least one filter above to see matching gifts.
          </p>
        ) : (
          <>
            {(products as Product[] | null) && (products as Product[]).length > 0 && (
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify(itemListSchema(products as Product[]))
                }}
              />
            )}
            <ProductGrid products={(products as Product[] | null) ?? []} />
          </>
        )}
      </div>
    </div>
  );
}

function FilterSelect({
  name,
  label,
  options,
  defaultValue
}: {
  name: string;
  label: string;
  options: { label: string; value: string }[];
  defaultValue?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium" htmlFor={`gift-${name}`}>
        {label}
      </label>
      <select
        id={`gift-${name}`}
        name={name}
        defaultValue={defaultValue ?? ""}
        className="input"
      >
        <option value="">Any</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
```

## File: ./components/ReviewsSection.tsx
```tsx
"use client";

import { useState, type FormEvent } from "react";
import type { Review } from "@/types";
import StarRating from "./StarRating";
import { useToast } from "@/lib/context/ToastContext";

interface ReviewsSectionProps {
  productId: string;
  initialReviews: Review[];
  initialAverage: number;
}

export default function ReviewsSection({
  productId,
  initialReviews,
  initialAverage
}: ReviewsSectionProps) {
  const [reviews, setReviews] = useState(initialReviews);
  const [average, setAverage] = useState(initialAverage);
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const { showToast } = useToast();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rating === 0) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        name: String(form.get("name") ?? ""),
        rating,
        text: String(form.get("text") ?? "")
      })
    });

    if (res.ok) {
      const refreshed = await fetch(`/api/reviews?productId=${productId}`);
      if (refreshed.ok) {
        const data = await refreshed.json();
        setReviews(data.reviews);
        setAverage(data.averageRating);
      }
      setStatus("sent");
      setRating(0);
      e.currentTarget.reset();
      showToast("Review submitted — thank you!");
    } else {
      setStatus("error");
    }
  }

  return (
    <section className="mt-16 border-t border-border pt-12">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl">Reviews</h2>
        {reviews.length > 0 && (
          <span className="flex items-center gap-2 text-sm text-ink-secondary">
            <StarRating value={average} size="sm" /> {average.toFixed(1)} ({reviews.length})
          </span>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 text-ink-secondary">No reviews yet — be the first to share yours.</p>
      ) : (
        <ul className="mt-6 space-y-6">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-md border border-border bg-surface p-5 dark:bg-surface-dark">
              <div className="flex items-center justify-between">
                <p className="font-medium">{review.name}</p>
                <StarRating value={review.rating} size="sm" />
              </div>
              <p className="mt-2 text-sm text-ink-secondary">{review.text}</p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="mt-8 max-w-lg rounded-md border border-border bg-surface p-6 dark:bg-surface-dark">
        <h3 className="text-lg">Write a review</h3>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium">Your rating</label>
          <StarRating value={rating} onChange={setRating} size="lg" label="Select a rating" />
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="review-name">Name</label>
          <input id="review-name" name="name" required className="input" />
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="review-text">Review</label>
          <textarea id="review-text" name="text" rows={3} required className="input" />
        </div>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary mt-4 w-full sm:w-auto">
          {status === "sending" ? "Submitting…" : "Submit Review"}
        </button>
        {status === "sent" && <p className="mt-3 text-sm text-success" role="status">✓ Thanks for your review!</p>}
        {status === "error" && (
          <p className="mt-3 text-sm text-error" role="status">
            {rating === 0 ? "Please select a star rating." : "Something went wrong — please try again."}
          </p>
        )}
      </form>
    </section>
  );
}
```

## File: ./components/blog/BlogCard.tsx
```tsx
import Link from "next/link";
import Image from "next/image";
import type { BlogPost } from "@/types";

export default function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="group overflow-hidden rounded-lg border border-transparent bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-border hover:shadow-xl dark:bg-surface-dark">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-gradient-to-br from-surface-hover to-primary-50">
        {post.cover_image ? (
          <Image
            src={post.cover_image}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-3xl" aria-hidden="true">📝</span>
        )}
      </Link>
      <div className="p-6">
        {post.category && (
          <span className="text-[11px] uppercase tracking-[0.08em] text-primary-dark">{post.category}</span>
        )}
        <Link href={`/blog/${post.slug}`}>
          <h3 className="mt-1.5 font-heading text-xl font-semibold leading-snug">{post.title}</h3>
        </Link>
        {post.excerpt && <p className="mt-2.5 line-clamp-2 text-sm text-ink-secondary">{post.excerpt}</p>}
        <div className="mt-4 flex items-center gap-2 text-xs text-ink-secondary">
          {post.author_name && <span>{post.author_name}</span>}
          {post.reading_time && <span>· {post.reading_time} min read</span>}
        </div>
      </div>
    </article>
  );
}
```

## File: ./components/blog/TableOfContents.tsx
```tsx
import type { Heading } from "@/lib/utils/extractHeadings";

export default function TableOfContents({ headings }: { headings: Heading[] }) {
  if (headings.length === 0) return null;

  return (
    <nav aria-label="Table of contents" className="rounded-md border border-border bg-surface p-5 dark:bg-surface-dark lg:sticky lg:top-24">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-secondary">On this page</p>
      <ul className="space-y-2 text-sm">
        {headings.map((h) => (
          <li key={h.id} className={h.depth === 3 ? "pl-4" : ""}>
            <a href={`#${h.id}`} className="text-ink-secondary hover:text-primary-dark">
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

## File: ./components/blog/AuthorBio.tsx
```tsx
import Image from "next/image";

export default function AuthorBio({
  name,
  avatar
}: {
  name: string | null;
  avatar: string | null;
}) {
  if (!name) return null;

  return (
    <div className="flex items-center gap-4 rounded-md border border-border bg-surface p-5 dark:bg-surface-dark">
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-primary-light">
        {avatar && <Image src={avatar} alt={name} fill sizes="56px" className="object-cover" />}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-ink-secondary">Written by</p>
        <p className="font-heading text-lg font-semibold">{name}</p>
      </div>
    </div>
  );
}
```

## File: ./components/blog/ShareButtons.tsx
```tsx
"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";

export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium">Share:</span>
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
        <MessageCircle size={18} aria-hidden="true" />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X (Twitter)"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
        𝕏
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
        f
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="flex h-10 items-center rounded-full border border-border px-4 text-sm"
      >
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
```

## File: ./components/ProductCard.tsx
```tsx
"use client";

import { memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ShoppingBag, MessageCircle, Eye } from "lucide-react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/utils/formatPrice";
import { useCart } from "@/lib/context/CartContext";
import WishlistButton from "./WishlistButton";
import ProductImagePlaceholder from "./ProductImagePlaceholder";
import StarRating from "./StarRating";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const waText = encodeURIComponent(`Hi, I'm interested in the ${product.name}`);
  const isCartable = product.pricing_model === "fixed" && product.in_stock;
  const primaryMaterial = product.materials[0];

  // One badge only, by priority — not all five at once. Cluttering every
  // card with Bestseller + Limited + New + Custom Order badges is exactly
  // the "everything competes for attention" problem the palette review
  // itself flagged; restraint applies to badges as much as to color.
  const badge = product.is_bestseller
    ? "Bestseller"
    : product.categories?.is_seasonal
      ? "Limited Edition"
      : product.is_new
        ? "New"
        : product.pricing_model !== "fixed"
          ? "Custom Order"
          : null;

  async function quickAdd() {
    setAdding(true);
    await addItem(product.id, 1);
    setAdding(false);
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-transparent bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-border hover:shadow-xl dark:bg-surface-dark">
      <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-surface-hover to-primary-50">
        <Link
          href={`/products/${product.slug}`}
          className="absolute inset-0 z-0"
          aria-label={product.name}
        >
          {product.images[0] ? (
            <>
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              {/* Alternate view: crossfades in on hover if a second photo exists */}
              {product.images[1] && (
                <Image
                  src={product.images[1]}
                  alt={`${product.name} — alternate view`}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <span className="flex h-full items-center justify-center" aria-hidden="true">
              <ProductImagePlaceholder />
            </span>
          )}
        </Link>

        {badge && (
          <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
            {badge}
          </span>
        )}
        <WishlistButton productId={product.id} className="absolute right-4 top-4 z-10" />

        {/* Desktop-only quick-view affordance, revealed on hover */}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden translate-y-2 items-center justify-center gap-1.5 bg-bg/95 py-3 text-xs font-medium tracking-wide opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 dark:bg-bg-dark/95 md:flex">
          <Eye size={14} aria-hidden="true" /> Quick View
        </span>

        {/* Mobile-first quick-add: a large (48x48px) tap target, bottom-right of the image */}
        {isCartable ? (
          <button
            type="button"
            disabled={adding}
            onClick={quickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="absolute bottom-4 right-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-lg transition hover:bg-primary-dark active:scale-95 disabled:opacity-60"
          >
            <ShoppingBag size={20} aria-hidden="true" />
          </button>
        ) : (
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Inquire about ${product.name} on WhatsApp`}
            className="absolute bottom-4 right-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-ink shadow-lg transition hover:bg-[#20BD5A] active:scale-95"
          >
            <MessageCircle size={20} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-6">
        <span className="text-[11px] uppercase tracking-[0.08em] text-ink-secondary">
          {product.categories?.name}
        </span>
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-heading text-xl font-semibold leading-snug">{product.name}</h3>
        </Link>
        {product.reviewCount ? (
          <div className="flex items-center gap-1.5 text-xs text-ink-secondary">
            <StarRating value={product.averageRating ?? 0} size="sm" />
            <span>({product.reviewCount})</span>
          </div>
        ) : null}
        {/* Desktop-only meta: the extra horizontal room is used for a quick fabric/material spec */}
        {primaryMaterial && (
          <span className="hidden text-xs text-ink-secondary md:block">{primaryMaterial}</span>
        )}
        <span className="mt-auto pt-1 font-num text-lg font-semibold">
          {product.pricing_model === "custom_quote" ? "Custom Quote" : formatPrice(product.price)}
        </span>
        {isCartable ? (
          <button
            type="button"
            disabled={adding}
            onClick={quickAdd}
            className="btn btn-primary mt-1 w-full"
          >
            {adding ? "Adding…" : "Add to Cart"}
          </button>
        ) : (
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline mt-1 w-full"
          >
            Inquire on WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}

export default memo(ProductCard);
```

## File: ./components/ProductGallery.tsx
```tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import ProductImagePlaceholder from "./ProductImagePlaceholder";

export default function ProductGallery({
  images,
  productName
}: {
  images: string[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="relative aspect-square rounded-lg bg-gradient-to-br from-surface-hover to-primary-50">
        <ProductImagePlaceholder />
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-gradient-to-br from-surface-hover to-primary-50">
        <Image
          src={images[activeIndex]!}
          alt={`${productName}${activeIndex > 0 ? ` — view ${activeIndex + 1}` : ""}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          priority={activeIndex === 0}
        />
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto" role="tablist" aria-label={`${productName} photos`}>
          {images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`View photo ${i + 1} of ${images.length}`}
              onClick={() => setActiveIndex(i)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 transition ${
                i === activeIndex ? "border-primary" : "border-border opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={img} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

## File: ./components/EmptyState.tsx
```tsx
import Link from "next/link";

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyState({
  icon = "🧶",
  title,
  description,
  actionLabel,
  actionHref
}: EmptyStateProps) {
  return (
    <div className="rounded-md border border-border bg-surface p-10 text-center dark:bg-surface-dark">
      <span className="text-3xl" aria-hidden="true">{icon}</span>
      <p className="mt-3 font-heading text-xl">{title}</p>
      {description && <p className="mt-2 text-sm text-ink-secondary">{description}</p>}
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
```

## File: ./components/skeletons/CartItemSkeleton.tsx
```tsx
export default function CartItemSkeleton() {
  return (
    <div className="flex animate-pulse gap-3" role="status" aria-label="Loading cart">
      <div className="h-20 w-20 shrink-0 rounded-sm bg-surface-hover" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 rounded bg-surface-hover" />
        <div className="h-3 w-1/3 rounded bg-surface-hover" />
        <div className="h-8 w-24 rounded-full bg-surface-hover" />
      </div>
    </div>
  );
}
```

## File: ./components/skeletons/ProductGridSkeleton.tsx
```tsx
import ProductCardSkeleton from "./ProductCardSkeleton";

export default function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
      role="status"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
```

## File: ./components/skeletons/TableSkeleton.tsx
```tsx
export default function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div
      className="animate-pulse overflow-hidden rounded-md border border-border"
      role="status"
      aria-label="Loading"
    >
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-b border-border p-3 last:border-b-0">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-4 flex-1 rounded bg-surface-hover" />
          ))}
        </div>
      ))}
    </div>
  );
}
```

## File: ./components/skeletons/ProductCardSkeleton.tsx
```tsx
export default function ProductCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-md border border-border bg-surface dark:bg-surface-dark">
      <div className="aspect-square bg-surface-hover" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 rounded bg-surface-hover" />
        <div className="h-4 w-4/5 rounded bg-surface-hover" />
        <div className="h-4 w-1/3 rounded bg-surface-hover" />
        <div className="h-11 w-full rounded bg-surface-hover" />
      </div>
    </div>
  );
}
```

## File: ./components/ProductImagePlaceholder.tsx
```tsx
import { ImageIcon } from "lucide-react";

export default function ProductImagePlaceholder({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary-dark/50">
      <ImageIcon size={compact ? 32 : 48} strokeWidth={1.5} aria-hidden="true" />
      {!compact && <span className="text-xs font-medium">Photo coming soon</span>}
    </div>
  );
}
```

## File: ./components/PeacockMotif.tsx
```tsx
export default function PeacockMotif({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Decorative peacock feather illustration"
      className={className}
    >
      {/* radiating feather strands */}
      <g stroke="#004B49" strokeWidth="1.5" opacity="0.35">
        <line x1="200" y1="200" x2="200" y2="20" />
        <line x1="200" y1="200" x2="290" y2="45" />
        <line x1="200" y1="200" x2="355" y2="110" />
        <line x1="200" y1="200" x2="380" y2="200" />
        <line x1="200" y1="200" x2="355" y2="290" />
        <line x1="200" y1="200" x2="290" y2="355" />
        <line x1="200" y1="200" x2="200" y2="380" />
        <line x1="200" y1="200" x2="110" y2="355" />
        <line x1="200" y1="200" x2="45" y2="290" />
        <line x1="200" y1="200" x2="20" y2="200" />
        <line x1="200" y1="200" x2="45" y2="110" />
        <line x1="200" y1="200" x2="110" y2="45" />
      </g>

      {/* small satellite "eyes" */}
      {[
        [200, 60, 0.5],
        [320, 130, 0.45],
        [320, 270, 0.45],
        [200, 340, 0.5],
        [80, 270, 0.45],
        [80, 130, 0.45]
      ].map(([cx, cy, scale], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) scale(${scale})`}>
          <ellipse cx="0" cy="0" rx="34" ry="46" fill="#004B49" opacity="0.18" />
          <ellipse cx="0" cy="0" rx="22" ry="30" fill="#C7F8F7" opacity="0.6" />
          <circle cx="0" cy="0" r="10" fill="#C9A227" opacity="0.85" />
        </g>
      ))}

      {/* central eye */}
      <ellipse cx="200" cy="200" rx="70" ry="95" fill="#004B49" />
      <ellipse cx="200" cy="200" rx="52" ry="74" fill="#C7F8F7" />
      <ellipse cx="200" cy="200" rx="34" ry="50" fill="#002D2B" />
      <circle cx="200" cy="200" r="20" fill="#C9A227" />
      <circle cx="200" cy="200" r="8" fill="#D33B36" />
    </svg>
  );
}
```

## File: ./components/Navbar.tsx
```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Menu, X, Search } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

const NAV_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/gift-finder", label: "Gift Finder" },
  { href: "/about", label: "Our Story" },
  { href: "/custom-orders", label: "Custom Orders" },
  { href: "/blog", label: "Blog" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { itemCount, openDrawer } = useCart();
  const { items: wishlistItems } = useWishlist();

  return (
    <header className="sticky top-0 z-[100] border-b border-border bg-primary-50/90 backdrop-blur dark:bg-bg-dark/90">
      <div className="container-page flex h-[72px] items-center justify-between gap-4 md:h-[84px]">
        <Link href="/" className="shrink-0 font-heading text-xl font-bold text-primary-dark">
          Karigari by Radha Rani 🌸
        </Link>

        {searchOpen ? (
          <form action="/products" className="flex min-w-0 flex-1 items-center gap-2 lg:max-w-md">
            <label className="sr-only" htmlFor="nav-search">Search products</label>
            <input
              id="nav-search"
              name="q"
              autoFocus
              placeholder="Search products…"
              className="w-full rounded-sm border border-border bg-bg px-3 py-2 text-sm dark:bg-bg-dark"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <nav className="hidden gap-8 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-sm hover:text-primary-dark">
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-3">
          {!searchOpen && (
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border"
            >
              <Search size={20} className="text-ink-secondary" aria-hidden="true" />
            </button>
          )}
          <Link
            href="/wishlist"
            aria-label={`Wishlist, ${wishlistItems.length} item${wishlistItems.length === 1 ? "" : "s"}`}
            className="relative hidden h-11 w-11 items-center justify-center rounded-full border border-border sm:flex"
          >
            <Heart size={20} className="text-ink-secondary" aria-hidden="true" />
            {wishlistItems.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                {wishlistItems.length}
              </span>
            )}
          </Link>
          <button
            onClick={openDrawer}
            aria-label={`Open cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-border"
          >
            <ShoppingCart size={20} className="text-ink-secondary" aria-hidden="true" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-white">
                {itemCount}
              </span>
            )}
          </button>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary hidden sm:inline-flex bg-[#25D366] text-ink hover:bg-[#20BD5A]"
          >
            WhatsApp Us
          </a>
          <button
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`fixed inset-0 z-[200] flex flex-col bg-primary-50 p-6 transition-transform duration-200 dark:bg-bg-dark ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-end">
          <button
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Search, always visible at the top of the mobile drawer — the "search first" rule
            from the UX review, since mobile has no room for a persistent header search bar */}
        <form action="/products" className="mt-6 flex gap-2">
          <label className="sr-only" htmlFor="mobile-search">Search products</label>
          <input
            id="mobile-search"
            name="q"
            placeholder="Search products…"
            className="w-full rounded-sm border border-border bg-bg px-3 py-2.5 dark:bg-bg-dark"
          />
          <button type="submit" aria-label="Search" className="btn btn-outline shrink-0 px-4">
            <Search size={18} aria-hidden="true" />
          </button>
        </form>

        <ul className="mt-6 flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block py-4 font-heading text-2xl"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="border-b border-border">
            <Link href="/wishlist" onClick={() => setOpen(false)} className="block py-4 font-heading text-2xl">
              Wishlist ({wishlistItems.length})
            </Link>
          </li>
        </ul>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary mt-8 bg-[#25D366] text-ink hover:bg-[#20BD5A]"
        >
          WhatsApp Us
        </a>
      </div>
    </header>
  );
}
```

## File: ./components/Breadcrumbs.tsx
```tsx
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface Crumb {
  name: string;
  path: string;
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 overflow-x-auto whitespace-nowrap text-sm">
      <ol className="flex items-center gap-1.5">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-1.5">
              {isLast ? (
                <span className="text-ink-secondary" aria-current="page">
                  {item.name}
                </span>
              ) : (
                <>
                  <Link href={item.path} className="text-ink-secondary hover:text-primary-dark">
                    {item.name}
                  </Link>
                  <ChevronRight size={14} className="text-ink-secondary/60" aria-hidden="true" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
```

## File: ./components/WishlistButton.tsx
```tsx
"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/context/WishlistContext";

export default function WishlistButton({
  productId,
  className
}: {
  productId: string;
  className?: string;
}) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault(); // in case it's nested inside a <Link>
        e.stopPropagation();
        toggle(productId);
      }}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg/90 transition-transform active:scale-90 dark:bg-bg-dark/90 ${className ?? ""}`}
    >
      <Heart
        size={20}
        className={saved ? "fill-accent text-accent" : "text-ink-secondary"}
        aria-hidden="true"
      />
    </button>
  );
}
```

## File: ./components/CartDrawer.tsx
```tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { X, Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { formatPrice } from "@/lib/utils/formatPrice";
import EmptyState from "./EmptyState";

export default function CartDrawer() {
  const { cart, isDrawerOpen, closeDrawer, updateQuantity, removeItem, subtotal } = useCart();
  const items = cart?.cart_items ?? [];

  return (
    <>
      {isDrawerOpen && (
        <button
          aria-label="Close cart"
          onClick={closeDrawer}
          className="fixed inset-0 z-[250] bg-black/30"
        />
      )}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`fixed right-0 top-0 z-[260] flex h-full w-full max-w-sm flex-col bg-bg shadow-xl transition-transform duration-200 dark:bg-bg-dark ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="text-xl">Your Cart</h2>
          <button
            onClick={closeDrawer}
            aria-label="Close cart"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div onClick={closeDrawer}>
              <EmptyState
                title="Your cart is empty"
                actionLabel="Continue Shopping"
                actionHref="/products"
              />
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-sm bg-surface-hover">
                    {item.products?.images[0] && (
                      <Image
                        src={item.products.images[0]}
                        alt={item.products.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.products?.name}</p>
                    <p className="text-xs text-ink-secondary">
                      {formatPrice(item.products?.price ?? null)}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-border">
                        <button
                          className="flex h-11 w-11 items-center justify-center"
                          aria-label={`Decrease quantity of ${item.products?.name}`}
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        >
                          <Minus size={16} aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-sm">{item.quantity}</span>
                        <button
                          className="flex h-11 w-11 items-center justify-center"
                          aria-label={`Increase quantity of ${item.products?.name}`}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        className="text-xs text-error underline"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border p-5">
            <div className="mb-4 flex justify-between font-num font-semibold">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <Link href="/checkout" onClick={closeDrawer} className="btn btn-primary w-full">
              Proceed to WhatsApp Order
            </Link>
            <Link href="/cart" onClick={closeDrawer} className="btn btn-outline mt-3 w-full">
              View Full Cart
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
```

## File: ./components/TrustBadges.tsx
```tsx
import { Sparkles, ShieldCheck, MessageCircle } from "lucide-react";

export default function TrustBadges() {
  const badges = [
    { icon: Sparkles, label: "100% Handmade" },
    { icon: ShieldCheck, label: "Secure Ordering" },
    { icon: MessageCircle, label: "Confirmed on WhatsApp" }
  ];

  return (
    <div className="mt-6 grid grid-cols-3 gap-3 border-y border-border py-4">
      {badges.map(({ icon: Icon, label }) => (
        <div key={label} className="flex flex-col items-center gap-1.5 text-center">
          <Icon size={20} className="text-primary-dark" aria-hidden="true" />
          <span className="text-xs text-ink-secondary">{label}</span>
        </div>
      ))}
    </div>
  );
}
```

## File: ./components/AddToCartButton.tsx
```tsx
"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/lib/context/CartContext";

export default function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const isCartable = product.pricing_model === "fixed" && product.in_stock;

  if (!isCartable) {
    return (
      <p className="mt-2 text-sm text-ink-secondary">
        {product.in_stock
          ? "This is a made-to-order piece — use the WhatsApp button below for a quote."
          : "Currently out of stock."}
      </p>
    );
  }

  async function handleAdd() {
    setAdding(true);
    await addItem(product.id, quantity);
    setAdding(false);
    setQuantity(1);
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 items-center rounded-sm border border-border">
        <button
          type="button"
          className="h-full w-12"
          aria-label="Decrease quantity"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
        >
          <Minus size={16} aria-hidden="true" />
        </button>
        <span className="w-8 text-center">{quantity}</span>
        <button
          type="button"
          className="h-full w-12"
          aria-label="Increase quantity"
          onClick={() => setQuantity((q) => q + 1)}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
      <button type="button" onClick={handleAdd} disabled={adding} className="btn btn-primary flex-1">
        {adding ? "Adding…" : "Add to Cart"}
      </button>
    </div>
  );
}
```

## File: ./components/StarRating.tsx
```tsx
"use client";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const SIZES = { sm: "text-sm", md: "text-xl", lg: "text-2xl" };

export default function StarRating({ value, onChange, size = "md", label }: StarRatingProps) {
  const interactive = Boolean(onChange);

  return (
    <div
      role={interactive ? "radiogroup" : "img"}
      aria-label={label ?? `Rated ${value} out of 5 stars`}
      className={`inline-flex gap-1 text-secondary-dark ${SIZES[size]}`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (!interactive) {
          return (
            <span key={star} aria-hidden="true">
              {filled ? "★" : "☆"}
            </span>
          );
        }
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onClick={() => onChange?.(star)}
            className="leading-none"
          >
            {filled ? "★" : "☆"}
          </button>
        );
      })}
    </div>
  );
}
```

## File: ./components/Footer.tsx
```tsx
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-primary-50 py-16 dark:bg-surface-dark">
      <div className="container-page grid gap-10 md:grid-cols-4">
        <div>
          <p className="font-heading text-xl font-bold text-primary-dark">Karigari by Radha Rani 🌸</p>
          <p className="mt-3 max-w-[36ch] text-sm text-ink-secondary">
            Handmade woolen toys, god idol dresses and pooja thalis, crafted with devotion in India.
          </p>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Shop</h4>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li><Link href="/categories/woolen-toys">Woolen Toys</Link></li>
            <li><Link href="/categories/god-idol-dresses">God Idol Dresses</Link></li>
            <li><Link href="/categories/thali-designs">Thali Designs</Link></li>
            <li><Link href="/categories/accessories">Crochet Accessories</Link></li>
            <li><Link href="/gift-finder">Gift Finder</Link></li>
            <li><Link href="/lookbook">Lookbook</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Company</h4>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li><Link href="/about">Our Story</Link></li>
            <li><Link href="/custom-orders">Custom Orders</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/faqs">FAQs</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Policies</h4>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li><Link href="/shipping">Shipping</Link></li>
            <li><Link href="/returns">Returns</Link></li>
            <li><Link href="/privacy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="container-page mt-10 flex flex-wrap justify-between gap-2 border-t border-border pt-6 text-xs text-ink-secondary">
        <span>© {new Date().getFullYear()} Karigari by Radha Rani. All rights reserved.</span>
        <span>Made with 🧶 in India</span>
      </div>
    </footer>
  );
}
```

## File: ./components/ProductGrid.tsx
```tsx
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
```

## File: ./components/WhatsAppButton.tsx
```tsx
import { MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi, I'd like to know more")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-6 right-6 z-[300] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
    >
      <MessageCircle size={26} fill="white" aria-hidden="true" />
    </a>
  );
}
```

## File: ./components/NewsletterForm.tsx
```tsx
"use client";

import { useState, type FormEvent } from "react";

export default function NewsletterForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const email = new FormData(e.currentTarget).get("email");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "homepage" })
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <p className="mx-auto max-w-md text-center text-success" role="status">
        ✓ Subscribed — watch your inbox for new pieces and festival collections.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        required
        placeholder="you@example.com"
        className="input"
      />
      <button type="submit" disabled={status === "sending"} className="btn btn-primary shrink-0">
        {status === "sending" ? "Subscribing…" : "Subscribe"}
      </button>
      {status === "error" && (
        <p className="text-sm text-error sm:absolute" role="status">Something went wrong — please try again.</p>
      )}
    </form>
  );
}
```

## File: ./components/admin/AdminLogin.tsx
```tsx
"use client";

import { useState, type FormEvent } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";

export default function AdminLogin() {
  const { login, error } = useAdminAuth();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    await login(password);
    setSubmitting(false);
  }

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-20">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-md border border-border bg-surface p-8 dark:bg-surface-dark"
      >
        <h1 className="text-2xl">Admin Login</h1>
        <p className="mt-1 text-sm text-ink-secondary">Karigari by Radha Rani dashboard</p>
        <div className="mt-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            autoFocus
          />
        </div>
        {error && (
          <p className="mt-3 text-sm text-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={submitting} className="btn btn-primary mt-6 w-full">
          {submitting ? "Checking…" : "Log In"}
        </button>
      </form>
    </div>
  );
}
```

## File: ./components/admin/InquiriesTab.tsx
```tsx
"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  product_type: string | null;
  description: string;
  status: string;
  created_at: string;
}

export default function InquiriesTab() {
  const { authedFetch } = useAdminAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authedFetch("/api/admin/inquiries")
      .then((res) => res.json())
      .then((data) => setInquiries(data.inquiries ?? []))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <TableSkeleton rows={4} cols={3} />;
  if (inquiries.length === 0) return <EmptyState icon="💌" title="No custom-order inquiries yet" />;

  return (
    <ul className="space-y-4">
      {inquiries.map((inquiry) => (
        <li key={inquiry.id} className="rounded-md border border-border bg-surface p-5 dark:bg-surface-dark">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">
              {inquiry.name} — <span className="text-ink-secondary">{inquiry.product_type ?? "General"}</span>
            </p>
            <span className="text-xs text-ink-secondary">
              {new Date(inquiry.created_at).toLocaleDateString("en-IN")}
            </span>
          </div>
          <p className="mt-2 text-sm text-ink-secondary">{inquiry.description}</p>
          <p className="mt-2 text-xs">
            {inquiry.email} · {inquiry.phone}
          </p>
        </li>
      ))}
    </ul>
  );
}
```

## File: ./components/admin/NewsletterTab.tsx
```tsx
"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

interface Subscriber {
  id: string;
  email: string;
  source: string;
  created_at: string;
}

export default function NewsletterTab() {
  const { authedFetch } = useAdminAuth();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authedFetch("/api/admin/newsletter")
      .then((res) => res.json())
      .then((data) => setSubscribers(data.subscribers ?? []))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function exportCsv() {
    const header = "email,source,subscribed_at\n";
    const rows = subscribers
      .map((s) => `${s.email},${s.source},${new Date(s.created_at).toISOString()}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "karigari-newsletter-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <TableSkeleton rows={4} cols={3} />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-ink-secondary">{subscribers.length} subscriber{subscribers.length === 1 ? "" : "s"}</p>
        <button onClick={exportCsv} disabled={subscribers.length === 0} className="btn btn-outline">
          Export CSV
        </button>
      </div>
      {subscribers.length === 0 ? (
        <EmptyState icon="📧" title="No subscribers yet" />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left dark:bg-surface-dark">
              <tr>
                <th className="p-3">Email</th>
                <th className="p-3">Source</th>
                <th className="p-3">Subscribed</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s.id} className="border-t border-border">
                  <td className="p-3">{s.email}</td>
                  <td className="p-3 text-ink-secondary">{s.source}</td>
                  <td className="p-3 text-ink-secondary">
                    {new Date(s.created_at).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
```

## File: ./components/admin/OrdersTab.tsx
```tsx
"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import type { Order, OrderStatus } from "@/types";
import { formatPrice } from "@/lib/utils/formatPrice";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

const STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled"
];

export default function OrdersTab() {
  const { authedFetch } = useAdminAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    const res = await authedFetch("/api/admin/orders");
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateStatus(orderId: string, status: OrderStatus) {
    setUpdatingId(orderId);
    const res = await authedFetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    }
    setUpdatingId(null);
  }

  if (loading) return <TableSkeleton rows={5} cols={6} />;
  if (orders.length === 0) return <EmptyState icon="📦" title="No orders yet" />;

  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-surface text-left dark:bg-surface-dark">
          <tr>
            <th className="p-3">Order #</th>
            <th className="p-3">Customer</th>
            <th className="p-3">Items</th>
            <th className="p-3">Total</th>
            <th className="p-3">Placed</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-border">
              <td className="p-3 font-num">{order.id.slice(0, 8).toUpperCase()}</td>
              <td className="p-3">
                <div>{order.customer_name}</div>
                <div className="text-xs text-ink-secondary">{order.customer_phone}</div>
              </td>
              <td className="p-3">{order.items.length} item{order.items.length === 1 ? "" : "s"}</td>
              <td className="p-3 font-num">{formatPrice(order.total)}</td>
              <td className="p-3 text-ink-secondary">{new Date(order.created_at).toLocaleDateString("en-IN")}</td>
              <td className="p-3">
                <select
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                  className="rounded-sm border border-border bg-bg px-2 py-1.5 dark:bg-bg-dark"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

## File: ./components/admin/StatsOverview.tsx
```tsx
"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import { formatPrice } from "@/lib/utils/formatPrice";

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalInquiries: number;
  newsletterSubscribers: number;
}

export default function StatsOverview() {
  const { authedFetch } = useAdminAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    authedFetch("/api/admin/stats")
      .then((res) => res.json())
      .then(setStats);
  }, [authedFetch]);

  if (!stats) return <p className="text-ink-secondary">Loading…</p>;

  const cards = [
    { label: "Total Orders", value: stats.totalOrders },
    { label: "Pending Orders", value: stats.pendingOrders },
    { label: "Total Revenue", value: formatPrice(stats.totalRevenue) },
    { label: "Custom Inquiries", value: stats.totalInquiries },
    { label: "Newsletter Subscribers", value: stats.newsletterSubscribers }
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded-md border border-border bg-surface p-5 dark:bg-surface-dark">
          <p className="text-xs uppercase tracking-wide text-ink-secondary">{card.label}</p>
          <p className="mt-1 font-num text-2xl font-semibold">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
```

## File: ./components/SortSelect.tsx
```tsx
"use client";

import { useRouter } from "next/navigation";

const SORT_OPTIONS = [
  { value: "", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" }
];

export default function SortSelect({
  currentSort,
  categoryQuery
}: {
  currentSort: string;
  categoryQuery: string;
}) {
  const router = useRouter();

  return (
    <div className="mt-6 flex justify-end">
      <label className="sr-only" htmlFor="sort">Sort products</label>
      <select
        id="sort"
        defaultValue={currentSort}
        className="rounded-sm border border-border bg-bg px-3 py-2 text-sm dark:bg-bg-dark"
        onChange={(e) => router.push(`/products?${categoryQuery}sort=${e.target.value}`)}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}
```

## File: ./components/Accordion.tsx
```tsx
"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface AccordionItem {
  title: string;
  content: string;
}

export default function Accordion({ items }: { items: AccordionItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border border-y border-border">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={item.title}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={`accordion-panel-${i}`}
              className="flex w-full items-center justify-between py-4 text-left font-heading text-lg font-semibold"
            >
              {item.title}
              <ChevronDown
                size={20}
                className={`shrink-0 text-ink-secondary transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div id={`accordion-panel-${i}`} className="pb-4 text-sm text-ink-secondary">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
```

## File: ./karigari-ecommerce/types/index.ts
```ts
export type PricingModel = "fixed" | "made_to_order" | "custom_quote";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  emoji: string | null;
  is_seasonal: boolean;
  season: string | null;
  sort_order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category_id: string | null;
  categories?: Category | null; // populated via Supabase join
  description: string;
  pricing_model: PricingModel;
  price: number | null;
  original_price: number | null;
  images: string[];
  materials: string[];
  colors: string[];
  sizes: string[];
  care_instructions: string | null;
  features: string[];
  is_handmade: boolean;
  is_customizable: boolean;
  delivery_timeline: string;
  in_stock: boolean;
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  tags: string[];
  seo_title: string | null;
  seo_description: string | null;
}

export interface Review {
  id: string;
  product_id: string;
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  is_verified: boolean;
  created_at: string;
}

export interface CartItemVariant {
  color?: string;
  size?: string;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  variant: CartItemVariant | null;
  products?: Product; // populated via Supabase join
}

export interface Cart {
  id: string;
  session_id: string;
  cart_items: CartItem[];
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderLineItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number | null;
  variant?: CartItemVariant;
}

export interface OrderAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  id: string;
  cart_id: string | null;
  items: OrderLineItem[];
  subtotal: number;
  total: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address: OrderAddress | null;
  delivery_date: string | null;
  gift_wrap: boolean;
  special_instructions: string | null;
  whatsapp_message: string | null;
  status: OrderStatus;
  created_at: string;
}

export interface CreateOrderInput {
  sessionId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address?: OrderAddress;
  deliveryDate?: string;
  giftWrap?: boolean;
  specialInstructions?: string;
}

export interface WishlistItem {
  id: string;
  session_id: string;
  product_id: string;
  products?: Product;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  author_name: string | null;
  author_avatar: string | null;
  category: string | null;
  tags: string[];
  reading_time: number | null;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
}
```

## File: ./karigari-ecommerce/app/blog/loading.tsx
```tsx
export default function Loading() {
  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto h-10 w-56 animate-pulse rounded bg-surface-hover" />
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse overflow-hidden rounded-md border border-border">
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
```

## File: ./karigari-ecommerce/app/blog/page.tsx
```tsx
import Link from "next/link";
import { getPublishedPosts, getAllCategories } from "@/lib/api/blog";
import BlogCard from "@/components/blog/BlogCard";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Blog — Crochet, Craft & Devotion",
  description: "Stories on handmade craft, festival traditions, gifting and the making of Karigari by Radha Rani.",
  path: "/blog"
});

export const revalidate = 3600;

export default async function BlogListPage({
  searchParams
}: {
  searchParams: { page?: string; category?: string; q?: string };
}) {
  const page = Number(searchParams.page ?? "1") || 1;
  const { posts, totalPages } = await getPublishedPosts({
    page,
    category: searchParams.category,
    search: searchParams.q
  });
  const categories = await getAllCategories();

  return (
    <div className="container-page py-12 md:py-20">
      <div className="text-center">
        <h1>Karigari Blog</h1>
        <p className="mx-auto mt-3 max-w-[60ch] text-ink-secondary">
          Crochet, craft and devotion — notes from the workshop.
        </p>
      </div>

      <form className="mx-auto mt-8 flex max-w-md gap-2" action="/blog">
        <label className="sr-only" htmlFor="blog-search">Search posts</label>
        <input
          id="blog-search"
          name="q"
          defaultValue={searchParams.q}
          placeholder="Search posts…"
          className="w-full rounded-sm border border-border bg-bg px-3 py-2.5 dark:bg-bg-dark"
        />
        <button type="submit" className="btn btn-outline">Search</button>
      </form>

      {categories.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            href="/blog"
            className={`rounded-full border px-4 py-2 text-sm ${!searchParams.category ? "border-primary bg-primary text-white" : "border-border"}`}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/blog?category=${encodeURIComponent(cat)}`}
              className={`rounded-full border px-4 py-2 text-sm capitalize ${searchParams.category === cat ? "border-primary bg-primary text-white" : "border-border"}`}
            >
              {cat.replace(/-/g, " ")}
            </Link>
          ))}
        </div>
      )}

      {posts.length === 0 ? (
        <p className="mt-16 text-center text-ink-secondary">No posts found.</p>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-12 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/blog?page=${p}${searchParams.category ? `&category=${searchParams.category}` : ""}`}
              className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm ${p === page ? "border-primary bg-primary text-white" : "border-border"}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/blog/[slug]/page.tsx
```tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getPostBySlug, getRelatedPosts } from "@/lib/api/blog";
import { createPublicSupabase } from "@/lib/supabase/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/seo/schema";
import { extractHeadings } from "@/lib/utils/extractHeadings";
import { slugify } from "@/lib/utils/slugify";
import TableOfContents from "@/components/blog/TableOfContents";
import AuthorBio from "@/components/blog/AuthorBio";
import ShareButtons from "@/components/blog/ShareButtons";
import BlogCard from "@/components/blog/BlogCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_URL } from "@/lib/constants/site";

export const revalidate = 3600;


export async function generateStaticParams() {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("slug")
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString());
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);
  if (!post) return {};
  return buildMetadata({
    title: post.seo_title ?? post.title,
    description: post.seo_description ?? post.excerpt ?? post.title,
    path: `/blog/${post.slug}`,
    image: post.cover_image ?? undefined
  });
}

// Headings get a matching id so the MDXRemote-rendered h2/h3 line up with
// the extractHeadings()-generated table of contents links.
function makeHeadingComponents() {
  const seen = new Map<string, number>();
  function idFor(children: React.ReactNode) {
    const text = String(children);
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  }
  return {
    h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h2 id={idFor(props.children)} className="mt-10 scroll-mt-24 text-2xl">{props.children}</h2>
    ),
    h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h3 id={idFor(props.children)} className="mt-8 scroll-mt-24 text-xl">{props.children}</h3>
    ),
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
      <p className="mt-4 leading-relaxed text-ink-secondary" {...props} />
    ),
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
      <ul className="mt-4 list-disc space-y-2 pl-6 text-ink-secondary" {...props} />
    ),
    a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a className="text-primary-dark underline" {...props} />
    )
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPostBySlug(params.slug);
  if (!post) notFound();

  const [related, headings] = await Promise.all([
    getRelatedPosts(post),
    Promise.resolve(extractHeadings(post.content))
  ]);

  const url = `${SITE_URL}/blog/${post.slug}`;
  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` }
  ];

  return (
    <article className="container-page py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema(post)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbItems)) }}
      />

      <Breadcrumbs items={breadcrumbItems} />

      <div className="mx-auto max-w-3xl text-center">
        {post.category && <span className="text-xs uppercase tracking-wide text-primary-dark">{post.category}</span>}
        <h1 className="mt-2">{post.title}</h1>
        <div className="mt-3 flex items-center justify-center gap-2 text-sm text-ink-secondary">
          {post.author_name && <span>{post.author_name}</span>}
          {post.published_at && (
            <span>· {new Date(post.published_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</span>
          )}
          {post.reading_time && <span>· {post.reading_time} min read</span>}
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl gap-10 lg:grid-cols-[1fr_240px]">
        <div className="order-2 lg:order-1">
          <MDXRemote source={post.content} components={makeHeadingComponents()} />

          <div className="mt-12 flex flex-col gap-6 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
            <AuthorBio name={post.author_name} avatar={post.author_avatar} />
            <ShareButtons url={url} title={post.title} />
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <TableOfContents headings={headings} />
        </div>
      </div>

      {related.length > 0 && (
        <div className="mx-auto mt-20 max-w-5xl">
          <h2 className="text-2xl">Related posts</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <BlogCard key={r.id} post={r} />
            ))}
          </div>
        </div>
      )}

      <div className="mt-12 text-center">
        <Link href="/blog" className="btn btn-outline">← Back to Blog</Link>
      </div>
    </article>
  );
}
```

## File: ./karigari-ecommerce/app/robots.ts
```ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants/site";


export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin", "/cart", "/checkout", "/orders/", "/wishlist"]
    },
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
```

## File: ./karigari-ecommerce/app/checkout/page.tsx
```tsx
"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/lib/context/CartContext";
import { useToast } from "@/lib/context/ToastContext";
import { getClientSessionId } from "@/lib/utils/getClientSessionId";
import { formatPrice } from "@/lib/utils/formatPrice";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, subtotal } = useCart();
  const { showToast } = useToast();
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const items = cart?.cart_items ?? [];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);

    const payload = {
      sessionId: getClientSessionId(),
      customerName: String(form.get("name") ?? ""),
      customerPhone: String(form.get("phone") ?? ""),
      customerEmail: String(form.get("email") ?? "") || undefined,
      address: {
        line1: String(form.get("line1") ?? ""),
        line2: String(form.get("line2") ?? "") || undefined,
        city: String(form.get("city") ?? ""),
        state: String(form.get("state") ?? ""),
        pincode: String(form.get("pincode") ?? "")
      },
      deliveryDate: String(form.get("deliveryDate") ?? "") || undefined,
      giftWrap: form.get("giftWrap") === "on",
      specialInstructions: String(form.get("specialInstructions") ?? "") || undefined
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not place order");

      setFallbackUrl(data.whatsappUrl);
      showToast("Order placed! Opening WhatsApp…");
      window.location.href = data.whatsappUrl;
      // If the redirect is blocked (e.g. desktop popup blocker), the order
      // confirmation link below stays visible as a fallback.
      setTimeout(() => router.push(`/orders/${data.order.id}`), 1500);
    } catch {
      setStatus("error");
    }
  }

  if (items.length === 0 && !fallbackUrl) {
    return (
      <div className="container-page py-20 text-center">
        <h1>Nothing to check out</h1>
        <p className="mt-3 text-ink-secondary">Your cart is empty.</p>
        <Link href="/products" className="btn btn-primary mt-6">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12 md:py-20">
      <h1>Checkout</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="name">Full name</label>
              <input id="name" name="name" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="phone">Phone / WhatsApp</label>
              <input id="phone" name="phone" type="tel" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="email">Email (optional)</label>
            <input id="email" name="email" type="email" className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="line1">Address</label>
            <input id="line1" name="line1" required placeholder="House / street" className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
          </div>
          <input name="line2" placeholder="Landmark (optional)" className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
          <div className="grid gap-5 sm:grid-cols-3">
            <input name="city" required placeholder="City" className="rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
            <input name="state" required placeholder="State" className="rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
            <input name="pincode" required placeholder="Pincode" className="rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="deliveryDate">Needed by (optional)</label>
              <input id="deliveryDate" name="deliveryDate" type="date" className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
            </div>
            <label className="mt-8 flex items-center gap-2 text-sm">
              <input type="checkbox" name="giftWrap" className="h-5 w-5" /> Gift wrap this order
            </label>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="specialInstructions">Special requests (optional)</label>
            <textarea id="specialInstructions" name="specialInstructions" rows={3} className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
          </div>

          <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full">
            {status === "sending" ? "Placing order…" : "Place Order via WhatsApp"}
          </button>

          {status === "error" && (
            <p className="rounded-md border border-error p-4 text-sm text-error" role="status">
              Something went wrong placing your order — please try again or message us directly on WhatsApp.
            </p>
          )}

          {fallbackUrl && (
            <p className="rounded-md border border-success p-4 text-sm text-success" role="status">
              Order placed — if WhatsApp didn&apos;t open automatically,{" "}
              <a href={fallbackUrl} target="_blank" rel="noopener noreferrer" className="underline">
                tap here to send it
              </a>.
            </p>
          )}
        </form>

        <aside className="h-fit rounded-md border border-border bg-surface p-6 dark:bg-surface-dark">
          <h2 className="text-lg">Order Summary</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between text-ink-secondary">
                <span>{item.products?.name} × {item.quantity}</span>
                <span>{formatPrice((item.products?.price ?? 0) * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-border pt-4 font-num text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/checkout/layout.tsx
```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: true }
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

## File: ./karigari-ecommerce/app/fonts.ts
```ts
import { Cormorant_Garamond, Playfair_Display, Inter, Space_Grotesk } from "next/font/google";

export const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
  display: "swap"
});

export const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-accent",
  display: "swap"
});

export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",
  display: "swap"
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-num",
  display: "swap"
});

export const fontVariables = `${cormorantGaramond.variable} ${playfairDisplay.variable} ${inter.variable} ${spaceGrotesk.variable}`;
```

## File: ./karigari-ecommerce/app/products/loading.tsx
```tsx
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
```

## File: ./karigari-ecommerce/app/products/page.tsx
```tsx
import Link from "next/link";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import SortSelect from "@/components/SortSelect";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "All Products",
  description: "Browse every handmade woolen toy, god idol dress, thali set and crochet accessory — all made to order in small batches.",
  path: "/products"
});

export const revalidate = 3600;

export default async function ProductsPage({
  searchParams
}: {
  searchParams: { category?: string; sort?: string };
}) {
  const supabase = createPublicSupabase();
  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");

  let query = supabase.from("products").select("*, categories(*)").eq("in_stock", true);
  if (searchParams.category) {
    const cat = (categories as Category[] | null)?.find((c) => c.slug === searchParams.category);
    if (cat) query = query.eq("category_id", cat.id);
  }

  switch (searchParams.sort) {
    case "price-asc":
      query = query.order("price", { ascending: true, nullsFirst: false });
      break;
    case "price-desc":
      query = query.order("price", { ascending: false, nullsFirst: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }
  const { data: products } = await query;

  const currentSort = searchParams.sort ?? "";
  const categoryQuery = searchParams.category ? `category=${searchParams.category}&` : "";

  return (
    <div className="container-page py-12 md:py-20">
      <h1 className="text-center">All Products</h1>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/products"
          className={`rounded-full border px-4 py-2 text-sm ${
            !searchParams.category ? "border-primary bg-primary text-white" : "border-border"
          }`}
        >
          All
        </Link>
        {(categories as Category[] | null)?.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.slug}`}
            className={`rounded-full border px-4 py-2 text-sm ${
              searchParams.category === cat.slug ? "border-primary bg-primary text-white" : "border-border"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <SortSelect currentSort={currentSort} categoryQuery={categoryQuery} />

      <div className="mt-10">
        <ProductGrid products={(products as Product[] | null) ?? []} />
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/products/[slug]/page.tsx
```tsx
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
```

## File: ./karigari-ecommerce/app/global-error.tsx
```tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production, wire this to an error-tracking service (e.g. Sentry).
    // Kept as a comment rather than a console.error so nothing logs to the
    // browser console by default — see README for adding real monitoring.
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <span className="text-4xl" aria-hidden="true">🌸</span>
          <h1 className="mt-4 font-heading text-3xl font-bold">Something went wrong</h1>
          <p className="mt-3 max-w-[50ch] text-gray-600">
            Sorry about that — please try again, or head back to the homepage. If this keeps
            happening, message us on WhatsApp and we&apos;ll sort it out.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              onClick={reset}
              className="inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-lg bg-[#004B49] px-6 font-medium text-white"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[48px] min-w-[120px] items-center justify-center rounded-lg border border-gray-300 px-6 font-medium"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
```

## File: ./karigari-ecommerce/app/error.tsx
```tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Wire to an error-tracking service (Sentry, etc.) in production.
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="text-4xl" aria-hidden="true">🌸</span>
      <h1 className="mt-4">Something went wrong</h1>
      <p className="mt-3 max-w-[50ch] text-ink-secondary">
        Sorry about that — please try again, or head back to the homepage. If this keeps
        happening, message us on WhatsApp and we&apos;ll sort it out.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button onClick={reset} className="btn btn-primary">Try Again</button>
        <Link href="/" className="btn btn-outline">Back to Home</Link>
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/globals.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    scroll-behavior: smooth;
  }
  body {
    @apply bg-bg text-ink font-body antialiased dark:bg-bg-dark dark:text-ink-light;
  }
  h1, h2, h3, h4 {
    @apply font-heading font-bold text-ink dark:text-ink-light;
  }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    *, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }
  }
}

@layer components {
  .container-page {
    @apply mx-auto max-w-container px-6;
  }
  .btn {
    @apply inline-flex min-h-[48px] min-w-[120px] items-center justify-center gap-2 rounded-sm px-6 font-medium transition hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark;
  }
  .btn-primary {
    @apply bg-primary text-white shadow-sm hover:bg-primary-dark hover:shadow-md;
  }
  .btn-outline {
    @apply border border-border bg-transparent text-ink hover:border-primary-dark hover:text-primary-dark dark:text-ink-light;
  }
}
```

## File: ./karigari-ecommerce/app/cart/page.tsx
```tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { formatPrice } from "@/lib/utils/formatPrice";
import CartItemSkeleton from "@/components/skeletons/CartItemSkeleton";
import EmptyState from "@/components/EmptyState";

export default function CartPage() {
  const { cart, loading, updateQuantity, removeItem, subtotal } = useCart();
  const items = cart?.cart_items ?? [];

  if (loading) {
    return (
      <div className="container-page space-y-4 py-12 md:py-20">
        <div className="mx-auto h-8 w-40 animate-pulse rounded bg-surface-hover" />
        {Array.from({ length: 3 }).map((_, i) => (
          <CartItemSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title="Your cart is empty"
          description="Nothing here yet — go find something handmade."
          actionLabel="Continue Shopping"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-12 md:py-20">
      <h1>Your Cart</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <ul className="space-y-6">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex gap-4 rounded-md border border-border bg-surface p-4 dark:bg-surface-dark"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-surface-hover">
                {item.products?.images[0] && (
                  <Image
                    src={item.products.images[0]}
                    alt={item.products.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col">
                <p className="font-heading text-lg">{item.products?.name}</p>
                <p className="text-sm text-ink-secondary">{formatPrice(item.products?.price ?? null)}</p>
                <div className="mt-auto flex items-center gap-4">
                  <div className="flex h-11 items-center rounded-full border border-border">
                    <button
                      className="h-full w-11"
                      aria-label={`Decrease quantity of ${item.products?.name}`}
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <button
                      className="h-full w-11"
                      aria-label={`Increase quantity of ${item.products?.name}`}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <button className="text-sm text-error underline" onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-num font-semibold">
                {formatPrice((item.products?.price ?? 0) * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-md border border-border bg-surface p-6 dark:bg-surface-dark">
          <h2 className="text-lg">Order Summary</h2>
          <div className="mt-4 flex justify-between text-sm text-ink-secondary">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-2 text-xs text-ink-secondary">
            Shipping is confirmed with you directly on WhatsApp based on your location.
          </p>
          <div className="mt-4 flex justify-between border-t border-border pt-4 font-num text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <Link href="/checkout" className="btn btn-primary mt-6 w-full">
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/cart/layout.tsx
```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart",
  robots: { index: false, follow: true }
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

## File: ./karigari-ecommerce/app/page.tsx
```tsx
import Link from "next/link";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import PeacockMotif from "@/components/PeacockMotif";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Handmade Woolen Toys, God Idol Dresses & Pooja Thalis",
  description:
    "Premium handmade woolen toys, Laddu Gopal & Radha Krishna idol dresses, pooja thali sets, crochet accessories & tote bags — crafted with devotion in India.",
  path: "/"
});

export const revalidate = 3600; // ISR: re-fetch from Supabase at most once an hour

export default async function HomePage() {
  const supabase = createPublicSupabase();

  const [{ data: categories }, { data: featured }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase
      .from("products")
      .select("*, categories(*)")
      .eq("is_featured", true)
      .limit(8)
  ]);

  return (
    <>
      <section className="border-b border-border px-6 py-16 md:py-24">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="mb-2 block font-accent uppercase tracking-wide text-primary-dark">
              Handmade in India, since the first stitch
            </span>
            <h1 className="text-4xl leading-tight md:text-6xl">
              Handmade with Love,
              <br />
              Crafted with Devotion.
            </h1>
            <p className="mt-5 max-w-[46ch] text-lg text-ink-secondary">
              Woolen toys soft enough for a newborn&apos;s grip, silk poshaks fit for Laddu Gopal, and
              pooja thalis that carry a family&apos;s tradition forward.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/products" className="btn btn-primary">Explore Products</Link>
              <Link href="/custom-orders" className="btn btn-outline">Start a Custom Order</Link>
            </div>
          </div>
          <div className="flex aspect-[4/5] items-center justify-center rounded-xl bg-gradient-to-br from-surface to-primary-light p-12 shadow-xl">
            <PeacockMotif className="h-full w-full max-w-sm" />
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <h2 className="text-center">Shop by category</h2>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(categories as Category[] | null)?.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="rounded-md border border-border bg-surface p-6 text-center transition hover:-translate-y-1 hover:shadow-md dark:bg-surface-dark"
            >
              <span className="mb-2 block text-3xl" aria-hidden="true">{cat.emoji}</span>
              <h3 className="text-lg">{cat.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-surface py-16 dark:bg-surface-dark md:py-24">
        <div className="container-page">
          <h2 className="text-center">Bestsellers &amp; new arrivals</h2>
          <div className="mt-10">
            <ProductGrid products={(featured as Product[] | null) ?? []} />
          </div>
          <div className="mt-10 text-center">
            <Link href="/products" className="btn btn-outline">View all products</Link>
          </div>
        </div>
      </section>
    </>
  );
}
```

## File: ./karigari-ecommerce/app/custom-orders/page.tsx
```tsx
"use client";

import { useState, type FormEvent } from "react";

export default function CustomOrdersPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/custom-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="container-page grid gap-10 py-12 md:grid-cols-2 md:py-20">
      <div>
        <h1>Have a design in mind?</h1>
        <p className="mt-4 text-ink-secondary">
          Tell us the occasion, the colours, the name you want stitched in — we&apos;ll turn it into a
          quote within 48 hours. Custom pieces take 7–10 days to make once confirmed.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-surface p-8 dark:bg-surface-dark">
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="name">Full name</label>
          <input id="name" name="name" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="phone">Phone / WhatsApp</label>
          <input id="phone" name="phone" type="tel" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="productType">Product type</label>
          <select id="productType" name="productType" className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark">
            <option>Woolen Toy</option>
            <option>God Idol Dress</option>
            <option>Pooja Thali</option>
            <option>Festival Décor</option>
            <option>Crochet Accessory</option>
            <option>Something else</option>
          </select>
        </div>
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="description">Describe your idea</label>
          <textarea id="description" name="description" rows={4} required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full">
          {status === "sending" ? "Sending…" : "Send Inquiry"}
        </button>
        {status === "sent" && (
          <p className="mt-4 rounded-md border border-success p-4 text-success" role="status">
            ✓ Thank you — we&apos;ll reply with a quote within 48 hours.
          </p>
        )}
        {status === "error" && (
          <p className="mt-4 rounded-md border border-error p-4 text-error" role="status">
            Something went wrong — please try WhatsApp instead.
          </p>
        )}
      </form>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/not-found.tsx
```tsx
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true }
};

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="text-4xl" aria-hidden="true">🧶</span>
      <h1 className="mt-4">Page Not Found</h1>
      <p className="mt-3 max-w-[50ch] text-ink-secondary">
        The page you&apos;re looking for might have been moved, sold out, or never existed. Let&apos;s
        get you back to something handmade.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn btn-primary">Back to Home</Link>
        <Link href="/products" className="btn btn-outline">Browse Products</Link>
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/contact/page.tsx
```tsx
"use client";

import { useState, type FormEvent } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="container-page grid gap-10 py-12 md:grid-cols-2 md:py-20">
      <div>
        <h1>Questions before you order?</h1>
        <p className="mt-4 text-ink-secondary">
          Message us on WhatsApp for the fastest reply, or use the form and we&apos;ll email you back
          within one business day.
        </p>
        <p className="mt-6">✉️ hello@karigaribyradharani.in</p>
      </div>
      <form onSubmit={handleSubmit} className="rounded-lg border border-border bg-surface p-8 dark:bg-surface-dark">
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="name">Name</label>
          <input id="name" name="name" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="subject">Subject</label>
          <input id="subject" name="subject" className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="message">Message</label>
          <textarea id="message" name="message" rows={4} required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full">
          {status === "sending" ? "Sending…" : "Send Message"}
        </button>
        {status === "sent" && (
          <p className="mt-4 rounded-md border border-success p-4 text-success" role="status">
            ✓ Thanks for reaching out — we&apos;ll reply within one business day.
          </p>
        )}
        {status === "error" && (
          <p className="mt-4 rounded-md border border-error p-4 text-error" role="status">
            Something went wrong — please try WhatsApp instead.
          </p>
        )}
      </form>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/api/newsletter/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  email: z.string().email(),
  source: z.string().max(40).optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase
    .from("newsletter_subscribers")
    .upsert({ email: parsed.data.email, source: parsed.data.source ?? "website" }, { onConflict: "email" });

  if (error) {
    return NextResponse.json({ error: "Could not subscribe" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
```

## File: ./karigari-ecommerce/app/api/reviews/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getReviewsForProduct, createReview } from "@/lib/api/reviews";

const postSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().min(1).max(120),
  rating: z.number().int().min(1).max(5),
  text: z.string().min(1).max(1000)
});

export async function GET(request: Request) {
  const productId = new URL(request.url).searchParams.get("productId");
  if (!productId) {
    return NextResponse.json({ error: "Missing productId" }, { status: 400 });
  }

  try {
    const result = await getReviewsForProduct(productId);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Could not load reviews" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    await createReview(parsed.data);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not save review" }, { status: 500 });
  }
}
```

## File: ./karigari-ecommerce/app/api/cart/clear/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { clearCart } from "@/lib/api/cart";

const schema = z.object({ sessionId: z.string() });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const cart = await clearCart(parsed.data.sessionId);
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not clear cart" }, { status: 500 });
  }
}
```

## File: ./karigari-ecommerce/app/api/cart/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { getCart, addOrUpdateCartItem, removeCartItem } from "@/lib/api/cart";

const addSchema = z.object({
  sessionId: z.string(),
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(50),
  variant: z.object({ color: z.string().optional(), size: z.string().optional() }).optional()
});

const removeSchema = z.object({
  sessionId: z.string(),
  cartItemId: z.string().uuid()
});

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!isValidSessionId(sessionId)) {
    return NextResponse.json({ error: "Missing or invalid sessionId" }, { status: 400 });
  }

  try {
    const cart = await getCart(sessionId);
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not load cart" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = addSchema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const cart = await addOrUpdateCartItem(
      parsed.data.sessionId,
      parsed.data.productId,
      parsed.data.quantity,
      parsed.data.variant
    );
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not update cart" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = removeSchema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const cart = await removeCartItem(parsed.data.sessionId, parsed.data.cartItemId);
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not remove item" }, { status: 500 });
  }
}
```

## File: ./karigari-ecommerce/app/api/custom-orders/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z.string().min(6).max(20),
  productType: z.string().max(80).optional(),
  description: z.string().min(1).max(2000),
  budget: z.coerce.number().optional(),
  neededBy: z.string().optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase.from("inquiries").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    product_type: parsed.data.productType,
    description: parsed.data.description,
    budget: parsed.data.budget,
    needed_by: parsed.data.neededBy || null
  });

  if (error) {
    return NextResponse.json({ error: "Could not save inquiry" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
```

## File: ./karigari-ecommerce/app/api/contact/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(2000)
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase.from("contact_messages").insert(parsed.data);

  if (error) {
    return NextResponse.json({ error: "Could not save message" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
```

## File: ./karigari-ecommerce/app/api/orders/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { createOrderFromCart } from "@/lib/api/orders";

const schema = z.object({
  sessionId: z.string(),
  customerName: z.string().min(1).max(120),
  customerPhone: z.string().min(6).max(20),
  customerEmail: z.string().email().optional(),
  address: z
    .object({
      line1: z.string().min(1),
      line2: z.string().optional(),
      city: z.string().min(1),
      state: z.string().min(1),
      pincode: z.string().min(4).max(10)
    })
    .optional(),
  deliveryDate: z.string().optional(),
  giftWrap: z.boolean().optional(),
  specialInstructions: z.string().max(1000).optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const { order, whatsappUrl } = await createOrderFromCart(parsed.data);
    return NextResponse.json({ order, whatsappUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
```

## File: ./karigari-ecommerce/app/api/orders/[id]/route.ts
```ts
import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/api/orders";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const order = await getOrderById(params.id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ order });
}
```

## File: ./karigari-ecommerce/app/api/wishlist/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { getWishlist, toggleWishlistItem } from "@/lib/api/wishlist";

const schema = z.object({ sessionId: z.string(), productId: z.string().uuid() });

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!isValidSessionId(sessionId)) {
    return NextResponse.json({ error: "Missing or invalid sessionId" }, { status: 400 });
  }

  try {
    const items = await getWishlist(sessionId);
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Could not load wishlist" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const result = await toggleWishlistItem(parsed.data.sessionId, parsed.data.productId);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Could not update wishlist" }, { status: 500 });
  }
}
```

## File: ./karigari-ecommerce/app/api/admin/newsletter/route.ts
```ts
import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load subscribers" }, { status: 500 });
  return NextResponse.json({ subscribers: data });
}
```

## File: ./karigari-ecommerce/app/api/admin/orders/route.ts
```ts
import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load orders" }, { status: 500 });
  return NextResponse.json({ orders: data });
}
```

## File: ./karigari-ecommerce/app/api/admin/orders/[id]/route.ts
```ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  status: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"])
});

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("id", params.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Could not update order" }, { status: 500 });
  }

  return NextResponse.json({ order: data });
}
```

## File: ./karigari-ecommerce/app/api/admin/stats/route.ts
```ts
import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();

  const [orders, inquiries, subscribers, pendingOrders] = await Promise.all([
    supabase.from("orders").select("id, total", { count: "exact" }),
    supabase.from("inquiries").select("id", { count: "exact", head: true }),
    supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending")
  ]);

  const totalRevenue = (orders.data ?? []).reduce((sum, o) => sum + Number(o.total ?? 0), 0);

  return NextResponse.json({
    totalOrders: orders.count ?? 0,
    pendingOrders: pendingOrders.count ?? 0,
    totalRevenue,
    totalInquiries: inquiries.count ?? 0,
    newsletterSubscribers: subscribers.count ?? 0
  });
}
```

## File: ./karigari-ecommerce/app/api/admin/inquiries/route.ts
```ts
import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load inquiries" }, { status: 500 });
  return NextResponse.json({ inquiries: data });
}
```

## File: ./karigari-ecommerce/app/layout.tsx
```tsx
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/lib/context/CartContext";
import { WishlistProvider } from "@/lib/context/WishlistContext";
import { ToastProvider } from "@/lib/context/ToastContext";
import { organizationSchema, websiteSchema } from "@/lib/seo/schema";
import { SITE_URL, SITE_NAME } from "@/lib/constants/site";
import { fontVariables } from "./fonts";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Karigari by Radha Rani 🌸 | Handmade Woolen Toys, God Idol Dresses & Pooja Thalis",
    template: "%s | Karigari by Radha Rani"
  },
  description:
    "Premium handmade woolen toys, god idol dresses, pooja thali sets, festival gifts and crochet accessories — crafted with devotion in India.",
  keywords: [
    "handmade woolen toys India",
    "crochet toys online",
    "god idol dresses",
    "Laddu Gopal dress",
    "pooja thali decoration",
    "handmade gifts India"
  ],
  icons: { icon: "/favicon/favicon.ico", apple: "/favicon/apple-touch-icon.png" },
  openGraph: {
    title: SITE_NAME,
    description: "Handmade with Love, Crafted with Devotion — premium handmade woolen toys, god idol dresses and pooja thalis, made in India.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: "Handmade with Love, Crafted with Devotion."
  },
  // Fill these in via env vars once you've registered with each tool — see
  // README §10 "Technical SEO — Complete Setup Checklist". Leaving them
  // unset just omits the meta tag, it won't break the build.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined
  }
};

export const viewport = {
  themeColor: "#004B49"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema()) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-[400] focus:bg-secondary focus:px-4 focus:py-2"
        >
          Skip to main content
        </a>
        <ToastProvider>
          <CartProvider>
            <WishlistProvider>
              <Navbar />
              <main id="main">{children}</main>
              <Footer />
              <WhatsAppButton />
              <CartDrawer />
            </WishlistProvider>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
```

## File: ./karigari-ecommerce/app/orders/[id]/page.tsx
```tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getOrderById } from "@/lib/api/orders";
import { formatPrice } from "@/lib/utils/formatPrice";
import { buildWhatsAppLink } from "@/lib/constants/site";

export const metadata: Metadata = { title: "Order Confirmation", robots: { index: false } };

export default async function OrderConfirmationPage({ params }: { params: { id: string } }) {
  const order = await getOrderById(params.id);
  if (!order) notFound();

  const whatsappUrl = order.whatsapp_message ? buildWhatsAppLink(order.whatsapp_message) : null;

  return (
    <div className="container-page py-16 text-center md:py-24">
      <span className="text-4xl">🌸</span>
      <h1 className="mt-4">Thank you, {order.customer_name}!</h1>
      <p className="mt-2 text-ink-secondary">
        Order <strong>#{order.id.slice(0, 8).toUpperCase()}</strong> has been received.
      </p>

      <div className="mx-auto mt-8 max-w-md rounded-md border border-border bg-surface p-6 text-left dark:bg-surface-dark">
        <ul className="space-y-2 text-sm">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between">
              <span>{item.name} × {item.quantity}</span>
              <span>{item.price ? formatPrice(item.price * item.quantity) : "Custom Quote"}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-border pt-4 font-num font-semibold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      {whatsappUrl && (
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-8">
          Confirm on WhatsApp
        </a>
      )}
      <p className="mt-4 text-sm text-ink-secondary">
        We&apos;ll confirm your order and delivery timeline with you over WhatsApp.
      </p>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/lookbook/page.tsx
```tsx
import Link from "next/link";
import Image from "next/image";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "Lookbook",
  description: "A gallery of Karigari by Radha Rani pieces in the wild — for inspiration and gifting ideas.",
  path: "/lookbook"
});

export const revalidate = 3600;

export default async function LookbookPage() {
  const supabase = createPublicSupabase();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("in_stock", true)
    .order("created_at", { ascending: false });

  const withImages = ((products as Product[] | null) ?? []).filter((p) => p.images.length > 0);

  return (
    <div className="container-page py-12 md:py-20">
      <div className="text-center">
        <h1>Lookbook</h1>
        <p className="mx-auto mt-3 max-w-[60ch] text-ink-secondary">
          A closer look at the pieces — tap anything you love to see the product.
        </p>
      </div>

      {withImages.length === 0 ? (
        <p className="mt-16 text-center text-ink-secondary">
          Photos are on their way — check back soon, or browse the{" "}
          <Link href="/products" className="underline">
            full catalog
          </Link>{" "}
          in the meantime.
        </p>
      ) : (
        <div className="mt-10 columns-2 gap-4 sm:columns-3 lg:columns-4">
          {withImages.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group relative mb-4 block break-inside-avoid overflow-hidden rounded-md border border-border bg-gradient-to-br from-surface-hover to-primary-light"
            >
              <Image
                src={product.images[0]!}
                alt={product.name}
                width={400}
                height={400}
                sizes="(max-width: 768px) 50vw, 25vw"
                className="w-full object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 translate-y-full bg-bg/90 p-3 text-sm font-medium transition-transform group-hover:translate-y-0 dark:bg-bg-dark/90">
                {product.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/wishlist/page.tsx
```tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useCart } from "@/lib/context/CartContext";
import { formatPrice } from "@/lib/utils/formatPrice";
import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";
import EmptyState from "@/components/EmptyState";

export default function WishlistPage() {
  const { items, loading, toggle } = useWishlist();
  const { addItem } = useCart();

  if (loading) {
    return (
      <div className="container-page py-12 md:py-20">
        <div className="mx-auto h-8 w-48 animate-pulse rounded bg-surface-hover" />
        <div className="mt-10">
          <ProductGridSkeleton count={4} />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart on anything you love to save it here."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-12 md:py-20">
      <h1>Your Wishlist</h1>
      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => {
          const product = item.products;
          if (!product) return null;
          const isCartable = product.pricing_model === "fixed" && product.in_stock;

          return (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-md border border-border bg-surface shadow-sm dark:bg-surface-dark"
            >
              <div className="relative aspect-square bg-gradient-to-br from-surface-hover to-primary-light">
                <Link href={`/products/${product.slug}`}>
                  {product.images[0] && (
                    <Image src={product.images[0]} alt={product.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => toggle(product.id)}
                  aria-label="Remove from wishlist"
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg/90 dark:bg-bg-dark/90"
                >
                  <Heart size={18} className="fill-accent text-accent" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <Link href={`/products/${product.slug}`}>
                  <h3 className="font-heading text-lg font-semibold">{product.name}</h3>
                </Link>
                <span className="mt-auto font-num font-semibold">
                  {product.pricing_model === "custom_quote" ? "Custom Quote" : formatPrice(product.price)}
                </span>
                {isCartable ? (
                  <button type="button" onClick={() => addItem(product.id, 1)} className="btn btn-primary mt-2 w-full">
                    Add to Cart
                  </button>
                ) : (
                  <Link href={`/products/${product.slug}`} className="btn btn-outline mt-2 w-full">
                    View Details
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/wishlist/layout.tsx
```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Wishlist",
  robots: { index: false, follow: true }
};

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

## File: ./karigari-ecommerce/app/sitemap.ts
```ts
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
    "", "/products", "/custom-orders", "/faqs", "/contact", "/about", "/blog", "/gift-finder", "/lookbook"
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
```

## File: ./karigari-ecommerce/app/categories/[slug]/page.tsx
```tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import Breadcrumbs from "@/components/Breadcrumbs";
import type { Category, Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema } from "@/lib/seo/schema";

export const revalidate = 3600;

async function getCategory(slug: string): Promise<Category | null> {
  const supabase = createPublicSupabase();
  const { data } = await supabase.from("categories").select("*").eq("slug", slug).single();
  return data as Category | null;
}

export async function generateStaticParams() {
  const supabase = createPublicSupabase();
  const { data } = await supabase.from("categories").select("slug");
  return (data ?? []).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const category = await getCategory(params.slug);
  if (!category) return {};
  return buildMetadata({
    title: category.name,
    description: category.description ?? `Shop handmade ${category.name} from Karigari by Radha Rani.`,
    path: `/categories/${category.slug}`
  });
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = await getCategory(params.slug);
  if (!category) notFound();

  const supabase = createPublicSupabase();
  const { data: products } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("category_id", category.id)
    .eq("in_stock", true);

  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: category.name, path: `/categories/${category.slug}` }
  ];

  return (
    <div className="container-page py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbItems)) }}
      />
      <Breadcrumbs items={breadcrumbItems} />
      <h1 className="text-center">{category.name}</h1>
      {category.description && (
        <p className="mx-auto mt-3 max-w-[60ch] text-center text-ink-secondary">{category.description}</p>
      )}
      <div className="mt-10">
        <ProductGrid products={(products as Product[] | null) ?? []} />
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/admin/page.tsx
```tsx
"use client";

import { useState } from "react";
import { AdminAuthProvider, useAdminAuth } from "@/lib/context/AdminAuthContext";
import AdminLogin from "@/components/admin/AdminLogin";
import StatsOverview from "@/components/admin/StatsOverview";
import OrdersTab from "@/components/admin/OrdersTab";
import InquiriesTab from "@/components/admin/InquiriesTab";
import NewsletterTab from "@/components/admin/NewsletterTab";

const TABS = ["Overview", "Orders", "Inquiries", "Newsletter"] as const;
type Tab = (typeof TABS)[number];

function Dashboard() {
  const { logout } = useAdminAuth();
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className="container-page py-10 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Admin Dashboard</h1>
        <button onClick={logout} className="btn btn-outline">Log Out</button>
      </div>

      <div className="mt-6 mb-8">
        <StatsOverview />
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${
              tab === t ? "border-primary text-primary-dark" : "border-transparent text-ink-secondary"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "Overview" && (
          <p className="text-ink-secondary">
            Use the tabs above to review orders, custom-order inquiries, and newsletter subscribers.
          </p>
        )}
        {tab === "Orders" && <OrdersTab />}
        {tab === "Inquiries" && <InquiriesTab />}
        {tab === "Newsletter" && <NewsletterTab />}
      </div>
    </div>
  );
}

function AdminGate() {
  const { authenticated, checking } = useAdminAuth();

  if (checking) {
    return <div className="container-page py-20 text-center text-ink-secondary">Checking session…</div>;
  }
  return authenticated ? <Dashboard /> : <AdminLogin />;
}

export default function AdminPage() {
  return (
    <AdminAuthProvider>
      <AdminGate />
    </AdminAuthProvider>
  );
}
```

## File: ./karigari-ecommerce/app/admin/layout.tsx
```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false }
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

## File: ./karigari-ecommerce/app/gift-finder/loading.tsx
```tsx
import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";

export default function Loading() {
  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto h-10 w-56 animate-pulse rounded bg-surface-hover" />
      <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[70px] animate-pulse rounded-sm bg-surface-hover" />
        ))}
      </div>
      <div className="mt-12">
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/app/gift-finder/page.tsx
```tsx
import { createPublicSupabase } from "@/lib/supabase/public";
import ProductGrid from "@/components/ProductGrid";
import type { Product } from "@/types";
import { buildMetadata } from "@/lib/seo/metadata";
import { itemListSchema } from "@/lib/seo/schema";
import { OCCASIONS, RECIPIENTS, FESTIVALS, BUDGETS } from "@/lib/constants/giftFinder";

export const metadata = buildMetadata({
  title: "Gift Finder — Find the Perfect Handmade Gift",
  description: "Filter by occasion, recipient, festival and budget to find the right handmade gift from Karigari by Radha Rani.",
  path: "/gift-finder"
});

export const revalidate = 3600;

interface GiftFinderSearchParams {
  occasion?: string;
  recipient?: string;
  festival?: string;
  budget?: string;
}

export default async function GiftFinderPage({
  searchParams
}: {
  searchParams: GiftFinderSearchParams;
}) {
  const supabase = createPublicSupabase();
  let query = supabase.from("products").select("*, categories(*)").eq("in_stock", true);

  const activeTags = [searchParams.occasion, searchParams.recipient, searchParams.festival].filter(
    Boolean
  ) as string[];
  for (const tag of activeTags) {
    query = query.contains("tags", [tag]);
  }

  const budget = BUDGETS.find((b) => b.value === searchParams.budget);
  if (budget) {
    if (budget.min !== undefined) query = query.gte("price", budget.min);
    if (budget.max !== undefined) query = query.lte("price", budget.max);
  }

  const hasFilters = activeTags.length > 0 || Boolean(budget);
  const { data: products } = hasFilters
    ? await query
    : { data: [] as Product[] }; // don't dump the whole catalog before a filter is chosen

  return (
    <div className="container-page py-12 md:py-20">
      <div className="text-center">
        <h1>Gift Finder</h1>
        <p className="mx-auto mt-3 max-w-[60ch] text-ink-secondary">
          Tell us who it&apos;s for and what the occasion is — we&apos;ll narrow it down.
        </p>
      </div>

      <form className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4" action="/gift-finder">
        <FilterSelect name="occasion" label="Occasion" options={OCCASIONS} defaultValue={searchParams.occasion} />
        <FilterSelect name="recipient" label="Recipient" options={RECIPIENTS} defaultValue={searchParams.recipient} />
        <FilterSelect name="festival" label="Festival" options={FESTIVALS} defaultValue={searchParams.festival} />
        <FilterSelect name="budget" label="Budget" options={BUDGETS} defaultValue={searchParams.budget} />
        <button type="submit" className="btn btn-primary sm:col-span-2 lg:col-span-4">
          Find Gifts
        </button>
      </form>

      <div className="mt-12">
        {!hasFilters ? (
          <p className="text-center text-ink-secondary">
            Choose at least one filter above to see matching gifts.
          </p>
        ) : (
          <>
            {(products as Product[] | null) && (products as Product[]).length > 0 && (
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify(itemListSchema(products as Product[]))
                }}
              />
            )}
            <ProductGrid products={(products as Product[] | null) ?? []} />
          </>
        )}
      </div>
    </div>
  );
}

function FilterSelect({
  name,
  label,
  options,
  defaultValue
}: {
  name: string;
  label: string;
  options: { label: string; value: string }[];
  defaultValue?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium" htmlFor={`gift-${name}`}>
        {label}
      </label>
      <select
        id={`gift-${name}`}
        name={name}
        defaultValue={defaultValue ?? ""}
        className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark"
      >
        <option value="">Any</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/ReviewsSection.tsx
```tsx
"use client";

import { useState, type FormEvent } from "react";
import type { Review } from "@/types";
import StarRating from "./StarRating";
import { useToast } from "@/lib/context/ToastContext";

interface ReviewsSectionProps {
  productId: string;
  initialReviews: Review[];
  initialAverage: number;
}

export default function ReviewsSection({
  productId,
  initialReviews,
  initialAverage
}: ReviewsSectionProps) {
  const [reviews, setReviews] = useState(initialReviews);
  const [average, setAverage] = useState(initialAverage);
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const { showToast } = useToast();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rating === 0) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        name: String(form.get("name") ?? ""),
        rating,
        text: String(form.get("text") ?? "")
      })
    });

    if (res.ok) {
      const refreshed = await fetch(`/api/reviews?productId=${productId}`);
      if (refreshed.ok) {
        const data = await refreshed.json();
        setReviews(data.reviews);
        setAverage(data.averageRating);
      }
      setStatus("sent");
      setRating(0);
      e.currentTarget.reset();
      showToast("Review submitted — thank you!");
    } else {
      setStatus("error");
    }
  }

  return (
    <section className="mt-16 border-t border-border pt-12">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl">Reviews</h2>
        {reviews.length > 0 && (
          <span className="flex items-center gap-2 text-sm text-ink-secondary">
            <StarRating value={average} size="sm" /> {average.toFixed(1)} ({reviews.length})
          </span>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 text-ink-secondary">No reviews yet — be the first to share yours.</p>
      ) : (
        <ul className="mt-6 space-y-6">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-md border border-border bg-surface p-5 dark:bg-surface-dark">
              <div className="flex items-center justify-between">
                <p className="font-medium">{review.name}</p>
                <StarRating value={review.rating} size="sm" />
              </div>
              <p className="mt-2 text-sm text-ink-secondary">{review.text}</p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="mt-8 max-w-lg rounded-md border border-border bg-surface p-6 dark:bg-surface-dark">
        <h3 className="text-lg">Write a review</h3>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium">Your rating</label>
          <StarRating value={rating} onChange={setRating} size="lg" label="Select a rating" />
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="review-name">Name</label>
          <input id="review-name" name="name" required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium" htmlFor="review-text">Review</label>
          <textarea id="review-text" name="text" rows={3} required className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark" />
        </div>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary mt-4 w-full sm:w-auto">
          {status === "sending" ? "Submitting…" : "Submit Review"}
        </button>
        {status === "sent" && <p className="mt-3 text-sm text-success" role="status">✓ Thanks for your review!</p>}
        {status === "error" && (
          <p className="mt-3 text-sm text-error" role="status">
            {rating === 0 ? "Please select a star rating." : "Something went wrong — please try again."}
          </p>
        )}
      </form>
    </section>
  );
}
```

## File: ./karigari-ecommerce/components/blog/BlogCard.tsx
```tsx
import Link from "next/link";
import Image from "next/image";
import type { BlogPost } from "@/types";

export default function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="overflow-hidden rounded-md border border-border bg-surface shadow-sm transition hover:shadow-md dark:bg-surface-dark">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/9] bg-gradient-to-br from-surface-hover to-primary-light">
        {post.cover_image ? (
          <Image src={post.cover_image} alt={post.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-3xl" aria-hidden="true">📝</span>
        )}
      </Link>
      <div className="p-5">
        {post.category && (
          <span className="text-xs uppercase tracking-wide text-primary-dark">{post.category}</span>
        )}
        <Link href={`/blog/${post.slug}`}>
          <h3 className="mt-1 font-heading text-lg font-semibold">{post.title}</h3>
        </Link>
        {post.excerpt && <p className="mt-2 line-clamp-2 text-sm text-ink-secondary">{post.excerpt}</p>}
        <div className="mt-3 flex items-center gap-2 text-xs text-ink-secondary">
          {post.author_name && <span>{post.author_name}</span>}
          {post.reading_time && <span>· {post.reading_time} min read</span>}
        </div>
      </div>
    </article>
  );
}
```

## File: ./karigari-ecommerce/components/blog/TableOfContents.tsx
```tsx
import type { Heading } from "@/lib/utils/extractHeadings";

export default function TableOfContents({ headings }: { headings: Heading[] }) {
  if (headings.length === 0) return null;

  return (
    <nav aria-label="Table of contents" className="rounded-md border border-border bg-surface p-5 dark:bg-surface-dark lg:sticky lg:top-24">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-secondary">On this page</p>
      <ul className="space-y-2 text-sm">
        {headings.map((h) => (
          <li key={h.id} className={h.depth === 3 ? "pl-4" : ""}>
            <a href={`#${h.id}`} className="text-ink-secondary hover:text-primary-dark">
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

## File: ./karigari-ecommerce/components/blog/AuthorBio.tsx
```tsx
import Image from "next/image";

export default function AuthorBio({
  name,
  avatar
}: {
  name: string | null;
  avatar: string | null;
}) {
  if (!name) return null;

  return (
    <div className="flex items-center gap-4 rounded-md border border-border bg-surface p-5 dark:bg-surface-dark">
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-primary-light">
        {avatar && <Image src={avatar} alt={name} fill sizes="56px" className="object-cover" />}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-ink-secondary">Written by</p>
        <p className="font-heading text-lg font-semibold">{name}</p>
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/blog/ShareButtons.tsx
```tsx
"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";

export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium">Share:</span>
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
        <MessageCircle size={18} aria-hidden="true" />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X (Twitter)"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
        𝕏
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
        f
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="flex h-10 items-center rounded-full border border-border px-4 text-sm"
      >
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/ProductCard.tsx
```tsx
"use client";

import { memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ShoppingBag, MessageCircle, Eye } from "lucide-react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/utils/formatPrice";
import { useCart } from "@/lib/context/CartContext";
import WishlistButton from "./WishlistButton";
import ProductImagePlaceholder from "./ProductImagePlaceholder";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const waText = encodeURIComponent(`Hi, I'm interested in the ${product.name}`);
  const isCartable = product.pricing_model === "fixed" && product.in_stock;
  const primaryMaterial = product.materials[0];

  async function quickAdd() {
    setAdding(true);
    await addItem(product.id, 1);
    setAdding(false);
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-md border border-border bg-surface shadow-sm transition hover:shadow-md dark:bg-surface-dark">
      <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-surface-hover to-primary-light">
        <Link
          href={`/products/${product.slug}`}
          className="absolute inset-0 z-0"
          aria-label={product.name}
        >
          {product.images[0] ? (
            <>
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {/* Alternate view: crossfades in on hover if a second photo exists */}
              {product.images[1] && (
                <Image
                  src={product.images[1]}
                  alt={`${product.name} — alternate view`}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <span className="flex h-full items-center justify-center" aria-hidden="true">
              <ProductImagePlaceholder />
            </span>
          )}
        </Link>

        {(product.is_bestseller || product.is_new) && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold uppercase text-white shadow-sm">
            {product.is_bestseller ? "Bestseller" : "New"}
          </span>
        )}
        <WishlistButton productId={product.id} className="absolute right-3 top-3 z-10" />

        {/* Desktop-only quick-view affordance, revealed on hover */}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden translate-y-2 items-center justify-center gap-1.5 bg-bg/90 py-2.5 text-xs font-medium opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 dark:bg-bg-dark/90 md:flex">
          <Eye size={14} aria-hidden="true" /> Quick View
        </span>

        {/* Mobile-first quick-add: a large (48x48px) tap target, bottom-right of the image */}
        {isCartable ? (
          <button
            type="button"
            disabled={adding}
            onClick={quickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="absolute bottom-3 right-3 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-md transition hover:bg-primary-dark active:scale-95 disabled:opacity-60"
          >
            <ShoppingBag size={20} aria-hidden="true" />
          </button>
        ) : (
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Inquire about ${product.name} on WhatsApp`}
            className="absolute bottom-3 right-3 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-ink shadow-md transition hover:bg-[#20BD5A] active:scale-95"
          >
            <MessageCircle size={20} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="text-xs uppercase tracking-wide text-ink-secondary">
          {product.categories?.name}
        </span>
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-heading text-lg font-semibold">{product.name}</h3>
        </Link>
        {/* Desktop-only meta: the extra horizontal room is used for a quick fabric/material spec */}
        {primaryMaterial && (
          <span className="hidden text-xs text-ink-secondary md:block">{primaryMaterial}</span>
        )}
        <span className="mt-auto font-num font-semibold">
          {product.pricing_model === "custom_quote" ? "Custom Quote" : formatPrice(product.price)}
        </span>
        {isCartable ? (
          <button
            type="button"
            disabled={adding}
            onClick={quickAdd}
            className="btn btn-primary mt-2 w-full"
          >
            {adding ? "Adding…" : "Add to Cart"}
          </button>
        ) : (
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline mt-2 w-full"
          >
            Inquire on WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}

export default memo(ProductCard);
```

## File: ./karigari-ecommerce/components/ProductGallery.tsx
```tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import ProductImagePlaceholder from "./ProductImagePlaceholder";

export default function ProductGallery({
  images,
  productName
}: {
  images: string[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="relative aspect-square rounded-lg bg-gradient-to-br from-surface-hover to-primary-light">
        <ProductImagePlaceholder />
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-gradient-to-br from-surface-hover to-primary-light">
        <Image
          src={images[activeIndex]!}
          alt={`${productName}${activeIndex > 0 ? ` — view ${activeIndex + 1}` : ""}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          priority={activeIndex === 0}
        />
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto" role="tablist" aria-label={`${productName} photos`}>
          {images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`View photo ${i + 1} of ${images.length}`}
              onClick={() => setActiveIndex(i)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 transition ${
                i === activeIndex ? "border-primary" : "border-border opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={img} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/EmptyState.tsx
```tsx
import Link from "next/link";

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyState({
  icon = "🧶",
  title,
  description,
  actionLabel,
  actionHref
}: EmptyStateProps) {
  return (
    <div className="rounded-md border border-border bg-surface p-10 text-center dark:bg-surface-dark">
      <span className="text-3xl" aria-hidden="true">{icon}</span>
      <p className="mt-3 font-heading text-xl">{title}</p>
      {description && <p className="mt-2 text-sm text-ink-secondary">{description}</p>}
      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn btn-primary mt-5">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/skeletons/CartItemSkeleton.tsx
```tsx
export default function CartItemSkeleton() {
  return (
    <div className="flex animate-pulse gap-3" role="status" aria-label="Loading cart">
      <div className="h-20 w-20 shrink-0 rounded-sm bg-surface-hover" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 rounded bg-surface-hover" />
        <div className="h-3 w-1/3 rounded bg-surface-hover" />
        <div className="h-8 w-24 rounded-full bg-surface-hover" />
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/skeletons/ProductGridSkeleton.tsx
```tsx
import ProductCardSkeleton from "./ProductCardSkeleton";

export default function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
      role="status"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/skeletons/TableSkeleton.tsx
```tsx
export default function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div
      className="animate-pulse overflow-hidden rounded-md border border-border"
      role="status"
      aria-label="Loading"
    >
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-b border-border p-3 last:border-b-0">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-4 flex-1 rounded bg-surface-hover" />
          ))}
        </div>
      ))}
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/skeletons/ProductCardSkeleton.tsx
```tsx
export default function ProductCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-md border border-border bg-surface dark:bg-surface-dark">
      <div className="aspect-square bg-surface-hover" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 rounded bg-surface-hover" />
        <div className="h-4 w-4/5 rounded bg-surface-hover" />
        <div className="h-4 w-1/3 rounded bg-surface-hover" />
        <div className="h-11 w-full rounded bg-surface-hover" />
      </div>
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/ProductImagePlaceholder.tsx
```tsx
import { ImageIcon } from "lucide-react";

export default function ProductImagePlaceholder({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary-dark/50">
      <ImageIcon size={compact ? 32 : 48} strokeWidth={1.5} aria-hidden="true" />
      {!compact && <span className="text-xs font-medium">Photo coming soon</span>}
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/PeacockMotif.tsx
```tsx
export default function PeacockMotif({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Decorative peacock feather illustration"
      className={className}
    >
      {/* radiating feather strands */}
      <g stroke="#004B49" strokeWidth="1.5" opacity="0.35">
        <line x1="200" y1="200" x2="200" y2="20" />
        <line x1="200" y1="200" x2="290" y2="45" />
        <line x1="200" y1="200" x2="355" y2="110" />
        <line x1="200" y1="200" x2="380" y2="200" />
        <line x1="200" y1="200" x2="355" y2="290" />
        <line x1="200" y1="200" x2="290" y2="355" />
        <line x1="200" y1="200" x2="200" y2="380" />
        <line x1="200" y1="200" x2="110" y2="355" />
        <line x1="200" y1="200" x2="45" y2="290" />
        <line x1="200" y1="200" x2="20" y2="200" />
        <line x1="200" y1="200" x2="45" y2="110" />
        <line x1="200" y1="200" x2="110" y2="45" />
      </g>

      {/* small satellite "eyes" */}
      {[
        [200, 60, 0.5],
        [320, 130, 0.45],
        [320, 270, 0.45],
        [200, 340, 0.5],
        [80, 270, 0.45],
        [80, 130, 0.45]
      ].map(([cx, cy, scale], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) scale(${scale})`}>
          <ellipse cx="0" cy="0" rx="34" ry="46" fill="#004B49" opacity="0.18" />
          <ellipse cx="0" cy="0" rx="22" ry="30" fill="#C7F8F7" opacity="0.6" />
          <circle cx="0" cy="0" r="10" fill="#C9A227" opacity="0.85" />
        </g>
      ))}

      {/* central eye */}
      <ellipse cx="200" cy="200" rx="70" ry="95" fill="#004B49" />
      <ellipse cx="200" cy="200" rx="52" ry="74" fill="#C7F8F7" />
      <ellipse cx="200" cy="200" rx="34" ry="50" fill="#002D2B" />
      <circle cx="200" cy="200" r="20" fill="#C9A227" />
      <circle cx="200" cy="200" r="8" fill="#D33B36" />
    </svg>
  );
}
```

## File: ./karigari-ecommerce/components/Navbar.tsx
```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Menu, X } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

const NAV_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/gift-finder", label: "Gift Finder" },
  { href: "/about", label: "Our Story" },
  { href: "/custom-orders", label: "Custom Orders" },
  { href: "/blog", label: "Blog" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" }
];


export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { itemCount, openDrawer } = useCart();
  const { items: wishlistItems } = useWishlist();

  return (
    <header className="sticky top-0 z-[100] border-b border-border bg-bg/90 backdrop-blur dark:bg-bg-dark/90">
      <div className="container-page flex h-[72px] items-center justify-between md:h-[84px]">
        <Link href="/" className="font-heading text-xl font-bold text-primary-dark">
          Karigari by Radha Rani 🌸
        </Link>

        <nav className="hidden gap-8 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm hover:text-primary-dark">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/wishlist"
            aria-label={`Wishlist, ${wishlistItems.length} item${wishlistItems.length === 1 ? "" : "s"}`}
            className="relative hidden h-11 w-11 items-center justify-center rounded-full border border-border sm:flex"
          >
            <Heart size={20} className="text-ink-secondary" aria-hidden="true" />
            {wishlistItems.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                {wishlistItems.length}
              </span>
            )}
          </Link>
          <button
            onClick={openDrawer}
            aria-label={`Open cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-border"
          >
            <ShoppingCart size={20} className="text-ink-secondary" aria-hidden="true" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-white">
                {itemCount}
              </span>
            )}
          </button>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary hidden sm:inline-flex bg-[#25D366] text-ink hover:bg-[#20BD5A]"
          >
            WhatsApp Us
          </a>
          <button
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`fixed inset-0 z-[200] flex flex-col bg-bg p-6 transition-transform duration-200 dark:bg-bg-dark ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-end">
          <button
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <ul className="mt-10 flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block py-4 font-heading text-2xl"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="border-b border-border">
            <Link href="/wishlist" onClick={() => setOpen(false)} className="block py-4 font-heading text-2xl">
              Wishlist ({wishlistItems.length})
            </Link>
          </li>
        </ul>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary mt-8 bg-[#25D366] text-ink hover:bg-[#20BD5A]"
        >
          WhatsApp Us
        </a>
      </div>
    </header>
  );
}
```

## File: ./karigari-ecommerce/components/Breadcrumbs.tsx
```tsx
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface Crumb {
  name: string;
  path: string;
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 overflow-x-auto whitespace-nowrap text-sm">
      <ol className="flex items-center gap-1.5">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-1.5">
              {isLast ? (
                <span className="text-ink-secondary" aria-current="page">
                  {item.name}
                </span>
              ) : (
                <>
                  <Link href={item.path} className="text-ink-secondary hover:text-primary-dark">
                    {item.name}
                  </Link>
                  <ChevronRight size={14} className="text-ink-secondary/60" aria-hidden="true" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
```

## File: ./karigari-ecommerce/components/WishlistButton.tsx
```tsx
"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/context/WishlistContext";

export default function WishlistButton({
  productId,
  className
}: {
  productId: string;
  className?: string;
}) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault(); // in case it's nested inside a <Link>
        e.stopPropagation();
        toggle(productId);
      }}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg/90 transition-transform active:scale-90 dark:bg-bg-dark/90 ${className ?? ""}`}
    >
      <Heart
        size={20}
        className={saved ? "fill-accent text-accent" : "text-ink-secondary"}
        aria-hidden="true"
      />
    </button>
  );
}
```

## File: ./karigari-ecommerce/components/CartDrawer.tsx
```tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { X, Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import { formatPrice } from "@/lib/utils/formatPrice";
import EmptyState from "./EmptyState";

export default function CartDrawer() {
  const { cart, isDrawerOpen, closeDrawer, updateQuantity, removeItem, subtotal } = useCart();
  const items = cart?.cart_items ?? [];

  return (
    <>
      {isDrawerOpen && (
        <button
          aria-label="Close cart"
          onClick={closeDrawer}
          className="fixed inset-0 z-[250] bg-black/30"
        />
      )}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`fixed right-0 top-0 z-[260] flex h-full w-full max-w-sm flex-col bg-bg shadow-xl transition-transform duration-200 dark:bg-bg-dark ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="text-xl">Your Cart</h2>
          <button
            onClick={closeDrawer}
            aria-label="Close cart"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div onClick={closeDrawer}>
              <EmptyState
                title="Your cart is empty"
                actionLabel="Continue Shopping"
                actionHref="/products"
              />
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-sm bg-surface-hover">
                    {item.products?.images[0] && (
                      <Image
                        src={item.products.images[0]}
                        alt={item.products.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.products?.name}</p>
                    <p className="text-xs text-ink-secondary">
                      {formatPrice(item.products?.price ?? null)}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-border">
                        <button
                          className="flex h-11 w-11 items-center justify-center"
                          aria-label={`Decrease quantity of ${item.products?.name}`}
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        >
                          <Minus size={16} aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-sm">{item.quantity}</span>
                        <button
                          className="flex h-11 w-11 items-center justify-center"
                          aria-label={`Increase quantity of ${item.products?.name}`}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        className="text-xs text-error underline"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border p-5">
            <div className="mb-4 flex justify-between font-num font-semibold">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <Link href="/checkout" onClick={closeDrawer} className="btn btn-primary w-full">
              Proceed to WhatsApp Order
            </Link>
            <Link href="/cart" onClick={closeDrawer} className="btn btn-outline mt-3 w-full">
              View Full Cart
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
```

## File: ./karigari-ecommerce/components/AddToCartButton.tsx
```tsx
"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/lib/context/CartContext";

export default function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const isCartable = product.pricing_model === "fixed" && product.in_stock;

  if (!isCartable) {
    return (
      <p className="mt-2 text-sm text-ink-secondary">
        {product.in_stock
          ? "This is a made-to-order piece — use the WhatsApp button below for a quote."
          : "Currently out of stock."}
      </p>
    );
  }

  async function handleAdd() {
    setAdding(true);
    await addItem(product.id, quantity);
    setAdding(false);
    setQuantity(1);
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 items-center rounded-sm border border-border">
        <button
          type="button"
          className="h-full w-12"
          aria-label="Decrease quantity"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
        >
          <Minus size={16} aria-hidden="true" />
        </button>
        <span className="w-8 text-center">{quantity}</span>
        <button
          type="button"
          className="h-full w-12"
          aria-label="Increase quantity"
          onClick={() => setQuantity((q) => q + 1)}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
      <button type="button" onClick={handleAdd} disabled={adding} className="btn btn-primary flex-1">
        {adding ? "Adding…" : "Add to Cart"}
      </button>
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/StarRating.tsx
```tsx
"use client";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const SIZES = { sm: "text-sm", md: "text-xl", lg: "text-2xl" };

export default function StarRating({ value, onChange, size = "md", label }: StarRatingProps) {
  const interactive = Boolean(onChange);

  return (
    <div
      role={interactive ? "radiogroup" : "img"}
      aria-label={label ?? `Rated ${value} out of 5 stars`}
      className={`inline-flex gap-1 text-secondary-dark ${SIZES[size]}`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        if (!interactive) {
          return (
            <span key={star} aria-hidden="true">
              {filled ? "★" : "☆"}
            </span>
          );
        }
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onClick={() => onChange?.(star)}
            className="leading-none"
          >
            {filled ? "★" : "☆"}
          </button>
        );
      })}
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/Footer.tsx
```tsx
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface py-16 dark:bg-surface-dark">
      <div className="container-page grid gap-10 md:grid-cols-4">
        <div>
          <p className="font-heading text-xl font-bold text-primary-dark">Karigari by Radha Rani 🌸</p>
          <p className="mt-3 max-w-[36ch] text-sm text-ink-secondary">
            Handmade woolen toys, god idol dresses and pooja thalis, crafted with devotion in India.
          </p>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Shop</h4>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li><Link href="/categories/woolen-toys">Woolen Toys</Link></li>
            <li><Link href="/categories/god-idol-dresses">God Idol Dresses</Link></li>
            <li><Link href="/categories/thali-designs">Thali Designs</Link></li>
            <li><Link href="/categories/accessories">Crochet Accessories</Link></li>
            <li><Link href="/gift-finder">Gift Finder</Link></li>
            <li><Link href="/lookbook">Lookbook</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Company</h4>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li><Link href="/about">Our Story</Link></li>
            <li><Link href="/custom-orders">Custom Orders</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li><Link href="/faqs">FAQs</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-semibold">Policies</h4>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li><Link href="/shipping">Shipping</Link></li>
            <li><Link href="/returns">Returns</Link></li>
            <li><Link href="/privacy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="container-page mt-10 flex flex-wrap justify-between gap-2 border-t border-border pt-6 text-xs text-ink-secondary">
        <span>© {new Date().getFullYear()} Karigari by Radha Rani. All rights reserved.</span>
        <span>Made with 🧶 in India</span>
      </div>
    </footer>
  );
}
```

## File: ./karigari-ecommerce/components/ProductGrid.tsx
```tsx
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
    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/WhatsAppButton.tsx
```tsx
import { MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi, I'd like to know more")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-6 right-6 z-[300] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
    >
      <MessageCircle size={26} fill="white" aria-hidden="true" />
    </a>
  );
}
```

## File: ./karigari-ecommerce/components/admin/AdminLogin.tsx
```tsx
"use client";

import { useState, type FormEvent } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";

export default function AdminLogin() {
  const { login, error } = useAdminAuth();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    await login(password);
    setSubmitting(false);
  }

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-20">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-md border border-border bg-surface p-8 dark:bg-surface-dark"
      >
        <h1 className="text-2xl">Admin Login</h1>
        <p className="mt-1 text-sm text-ink-secondary">Karigari by Radha Rani dashboard</p>
        <div className="mt-6">
          <label className="mb-1 block text-sm font-medium" htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-sm border border-border bg-bg px-3 py-3 dark:bg-bg-dark"
            autoFocus
          />
        </div>
        {error && (
          <p className="mt-3 text-sm text-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={submitting} className="btn btn-primary mt-6 w-full">
          {submitting ? "Checking…" : "Log In"}
        </button>
      </form>
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/admin/InquiriesTab.tsx
```tsx
"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  product_type: string | null;
  description: string;
  status: string;
  created_at: string;
}

export default function InquiriesTab() {
  const { authedFetch } = useAdminAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authedFetch("/api/admin/inquiries")
      .then((res) => res.json())
      .then((data) => setInquiries(data.inquiries ?? []))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <TableSkeleton rows={4} cols={3} />;
  if (inquiries.length === 0) return <EmptyState icon="💌" title="No custom-order inquiries yet" />;

  return (
    <ul className="space-y-4">
      {inquiries.map((inquiry) => (
        <li key={inquiry.id} className="rounded-md border border-border bg-surface p-5 dark:bg-surface-dark">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">
              {inquiry.name} — <span className="text-ink-secondary">{inquiry.product_type ?? "General"}</span>
            </p>
            <span className="text-xs text-ink-secondary">
              {new Date(inquiry.created_at).toLocaleDateString("en-IN")}
            </span>
          </div>
          <p className="mt-2 text-sm text-ink-secondary">{inquiry.description}</p>
          <p className="mt-2 text-xs">
            {inquiry.email} · {inquiry.phone}
          </p>
        </li>
      ))}
    </ul>
  );
}
```

## File: ./karigari-ecommerce/components/admin/NewsletterTab.tsx
```tsx
"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

interface Subscriber {
  id: string;
  email: string;
  source: string;
  created_at: string;
}

export default function NewsletterTab() {
  const { authedFetch } = useAdminAuth();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authedFetch("/api/admin/newsletter")
      .then((res) => res.json())
      .then((data) => setSubscribers(data.subscribers ?? []))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function exportCsv() {
    const header = "email,source,subscribed_at\n";
    const rows = subscribers
      .map((s) => `${s.email},${s.source},${new Date(s.created_at).toISOString()}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "karigari-newsletter-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <TableSkeleton rows={4} cols={3} />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-ink-secondary">{subscribers.length} subscriber{subscribers.length === 1 ? "" : "s"}</p>
        <button onClick={exportCsv} disabled={subscribers.length === 0} className="btn btn-outline">
          Export CSV
        </button>
      </div>
      {subscribers.length === 0 ? (
        <EmptyState icon="📧" title="No subscribers yet" />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left dark:bg-surface-dark">
              <tr>
                <th className="p-3">Email</th>
                <th className="p-3">Source</th>
                <th className="p-3">Subscribed</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s.id} className="border-t border-border">
                  <td className="p-3">{s.email}</td>
                  <td className="p-3 text-ink-secondary">{s.source}</td>
                  <td className="p-3 text-ink-secondary">
                    {new Date(s.created_at).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/admin/OrdersTab.tsx
```tsx
"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import type { Order, OrderStatus } from "@/types";
import { formatPrice } from "@/lib/utils/formatPrice";
import TableSkeleton from "@/components/skeletons/TableSkeleton";
import EmptyState from "@/components/EmptyState";

const STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled"
];

export default function OrdersTab() {
  const { authedFetch } = useAdminAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    const res = await authedFetch("/api/admin/orders");
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateStatus(orderId: string, status: OrderStatus) {
    setUpdatingId(orderId);
    const res = await authedFetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    }
    setUpdatingId(null);
  }

  if (loading) return <TableSkeleton rows={5} cols={6} />;
  if (orders.length === 0) return <EmptyState icon="📦" title="No orders yet" />;

  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-surface text-left dark:bg-surface-dark">
          <tr>
            <th className="p-3">Order #</th>
            <th className="p-3">Customer</th>
            <th className="p-3">Items</th>
            <th className="p-3">Total</th>
            <th className="p-3">Placed</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-border">
              <td className="p-3 font-num">{order.id.slice(0, 8).toUpperCase()}</td>
              <td className="p-3">
                <div>{order.customer_name}</div>
                <div className="text-xs text-ink-secondary">{order.customer_phone}</div>
              </td>
              <td className="p-3">{order.items.length} item{order.items.length === 1 ? "" : "s"}</td>
              <td className="p-3 font-num">{formatPrice(order.total)}</td>
              <td className="p-3 text-ink-secondary">{new Date(order.created_at).toLocaleDateString("en-IN")}</td>
              <td className="p-3">
                <select
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                  className="rounded-sm border border-border bg-bg px-2 py-1.5 dark:bg-bg-dark"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/admin/StatsOverview.tsx
```tsx
"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";
import { formatPrice } from "@/lib/utils/formatPrice";

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalInquiries: number;
  newsletterSubscribers: number;
}

export default function StatsOverview() {
  const { authedFetch } = useAdminAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    authedFetch("/api/admin/stats")
      .then((res) => res.json())
      .then(setStats);
  }, [authedFetch]);

  if (!stats) return <p className="text-ink-secondary">Loading…</p>;

  const cards = [
    { label: "Total Orders", value: stats.totalOrders },
    { label: "Pending Orders", value: stats.pendingOrders },
    { label: "Total Revenue", value: formatPrice(stats.totalRevenue) },
    { label: "Custom Inquiries", value: stats.totalInquiries },
    { label: "Newsletter Subscribers", value: stats.newsletterSubscribers }
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded-md border border-border bg-surface p-5 dark:bg-surface-dark">
          <p className="text-xs uppercase tracking-wide text-ink-secondary">{card.label}</p>
          <p className="mt-1 font-num text-2xl font-semibold">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
```

## File: ./karigari-ecommerce/components/SortSelect.tsx
```tsx
"use client";

import { useRouter } from "next/navigation";

const SORT_OPTIONS = [
  { value: "", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" }
];

export default function SortSelect({
  currentSort,
  categoryQuery
}: {
  currentSort: string;
  categoryQuery: string;
}) {
  const router = useRouter();

  return (
    <div className="mt-6 flex justify-end">
      <label className="sr-only" htmlFor="sort">Sort products</label>
      <select
        id="sort"
        defaultValue={currentSort}
        className="rounded-sm border border-border bg-bg px-3 py-2 text-sm dark:bg-bg-dark"
        onChange={(e) => router.push(`/products?${categoryQuery}sort=${e.target.value}`)}
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}
```

## File: ./karigari-ecommerce/lib/context/CartContext.tsx
```tsx
"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Cart, CartItemVariant } from "@/types";
import { getClientSessionId } from "@/lib/utils/getClientSessionId";
import { useToast } from "./ToastContext";

interface CartContextValue {
  cart: Cart | null;
  loading: boolean;
  itemCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (productId: string, quantity?: number, variant?: CartItemVariant) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const { showToast } = useToast();

  const refresh = useCallback(async () => {
    const sessionId = getClientSessionId();
    if (!sessionId) return;
    const res = await fetch(`/api/cart?sessionId=${encodeURIComponent(sessionId)}`);
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addItem = useCallback(
    async (productId: string, quantity = 1, variant?: CartItemVariant) => {
      const sessionId = getClientSessionId();
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, productId, quantity, variant })
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data.cart);
        setDrawerOpen(true);
        showToast("Added to cart");
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback(async (cartItemId: string, quantity: number) => {
    if (!cart) return;
    const item = cart.cart_items.find((i) => i.id === cartItemId);
    if (!item) return;
    const sessionId = getClientSessionId();
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        productId: item.product_id,
        quantity,
        variant: item.variant ?? undefined
      })
    });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, [cart]);

  const removeItem = useCallback(async (cartItemId: string) => {
    const sessionId = getClientSessionId();
    const res = await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, cartItemId })
    });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, []);

  const clearCart = useCallback(async () => {
    const sessionId = getClientSessionId();
    const res = await fetch("/api/cart/clear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId })
    });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, []);

  const itemCount = useMemo(
    () => cart?.cart_items.reduce((sum, i) => sum + i.quantity, 0) ?? 0,
    [cart]
  );
  const subtotal = useMemo(
    () =>
      cart?.cart_items.reduce((sum, i) => sum + (i.products?.price ?? 0) * i.quantity, 0) ?? 0,
    [cart]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount,
        subtotal,
        isDrawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refresh
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
```

## File: ./karigari-ecommerce/lib/context/AdminAuthContext.tsx
```tsx
"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "karigari_admin_pw";

interface AdminAuthValue {
  authenticated: boolean;
  checking: boolean;
  error: string | null;
  login: (password: string) => Promise<void>;
  logout: () => void;
  authedFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [password, setPassword] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const verify = useCallback(async (pw: string) => {
    const res = await fetch("/api/admin/stats", { headers: { "x-admin-password": pw } });
    return res.ok;
  }, []);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.sessionStorage.getItem(STORAGE_KEY) : null;
    if (!stored) {
      setChecking(false);
      return;
    }
    verify(stored).then((ok) => {
      if (ok) {
        setPassword(stored);
        setAuthenticated(true);
      } else {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
      setChecking(false);
    });
  }, [verify]);

  const login = useCallback(
    async (pw: string) => {
      setError(null);
      const ok = await verify(pw);
      if (!ok) {
        setError("Incorrect password.");
        return;
      }
      window.sessionStorage.setItem(STORAGE_KEY, pw);
      setPassword(pw);
      setAuthenticated(true);
    },
    [verify]
  );

  const logout = useCallback(() => {
    window.sessionStorage.removeItem(STORAGE_KEY);
    setPassword(null);
    setAuthenticated(false);
  }, []);

  const authedFetch = useCallback(
    (input: string, init: RequestInit = {}) =>
      fetch(input, {
        ...init,
        headers: { ...init.headers, "x-admin-password": password ?? "" }
      }),
    [password]
  );

  return (
    <AdminAuthContext.Provider value={{ authenticated, checking, error, login, logout, authedFetch }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
```

## File: ./karigari-ecommerce/lib/context/ToastContext.tsx
```tsx
"use client";

import { createContext, useCallback, useContext, useState } from "react";

interface Toast {
  id: number;
  message: string;
  variant: "success" | "error";
}

interface ToastContextValue {
  showToast: (message: string, variant?: "success" | "error") => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let idCounter = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, variant: "success" | "error" = "success") => {
    const id = ++idCounter;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[400] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:pr-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto rounded-md px-4 py-3 text-sm text-white shadow-lg ${
              toast.variant === "success" ? "bg-success" : "bg-error"
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
```

## File: ./karigari-ecommerce/lib/context/WishlistContext.tsx
```tsx
"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { WishlistItem } from "@/types";
import { getClientSessionId } from "@/lib/utils/getClientSessionId";

interface WishlistContextValue {
  items: WishlistItem[];
  loading: boolean;
  isSaved: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const refresh = useCallback(async () => {
    const sessionId = getClientSessionId();
    if (!sessionId) return;
    const res = await fetch(`/api/wishlist?sessionId=${encodeURIComponent(sessionId)}`);
    if (res.ok) {
      const data = await res.json();
      const list = (data.items ?? []) as WishlistItem[];
      setItems(list);
      setSavedIds(new Set(list.map((i) => i.product_id)));
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const toggle = useCallback(
    async (productId: string) => {
      const sessionId = getClientSessionId();
      // optimistic update
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.has(productId) ? next.delete(productId) : next.add(productId);
        return next;
      });

      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, productId })
      });

      if (res.ok) {
        await refresh();
      } else {
        // roll back optimistic update on failure
        await refresh();
      }
    },
    [refresh]
  );

  const isSaved = useCallback((productId: string) => savedIds.has(productId), [savedIds]);

  const value = useMemo(
    () => ({ items, loading, isSaved, toggle, refresh }),
    [items, loading, isSaved, toggle, refresh]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
```

## File: ./karigari-ecommerce/lib/api/reviews.ts
```ts
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { Review } from "@/types";

export async function getReviewsForProduct(productId: string) {
  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load reviews");

  const reviews = (data ?? []) as Review[];
  const averageRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return { reviews, averageRating, totalReviews: reviews.length };
}

export async function createReview(input: {
  productId: string;
  name: string;
  rating: number;
  text: string;
}) {
  const supabase = createAdminSupabase();
  const { error } = await supabase.from("reviews").insert({
    product_id: input.productId,
    name: input.name,
    rating: input.rating,
    text: input.text,
    is_verified: false
  });
  if (error) throw new Error("Could not save review");
}
```

## File: ./karigari-ecommerce/lib/api/orders.ts
```ts
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { CreateOrderInput, Order, OrderLineItem } from "@/types";
import { getCart, clearCart } from "./cart";
import { SITE_NAME, buildWhatsAppLink } from "@/lib/constants/site";

export function buildWhatsAppMessage(order: {
  id: string;
  items: OrderLineItem[];
  total: number;
  customer_name: string;
  customer_phone: string;
  address?: { line1: string; city: string; state: string; pincode: string } | null;
  delivery_date?: string | null;
  special_instructions?: string | null;
}) {
  const itemLines = order.items
    .map((i) => `- ${i.name} x${i.quantity}${i.price ? ` (₹${i.price * i.quantity})` : " (custom quote)"}`)
    .join("\n");

  const lines = [
    `Hello ${SITE_NAME} 🌸,`,
    "I'd like to place an order.",
    `Order #: ${order.id.slice(0, 8).toUpperCase()}`,
    "Items:",
    itemLines,
    `Total: ₹${order.total}`,
    `Name: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`
  ];
  if (order.address) {
    lines.push(`Address: ${order.address.line1}, ${order.address.city}, ${order.address.state} ${order.address.pincode}`);
  }
  if (order.delivery_date) lines.push(`Delivery by: ${order.delivery_date}`);
  if (order.special_instructions) lines.push(`Custom requests: ${order.special_instructions}`);

  const message = lines.join("\n");
  return { message, whatsappUrl: buildWhatsAppLink(message) };
}

export async function createOrderFromCart(input: CreateOrderInput) {
  const supabase = createAdminSupabase();
  const cart = await getCart(input.sessionId);

  if (!cart || cart.cart_items.length === 0) {
    throw new Error("Cart is empty");
  }

  const items: OrderLineItem[] = cart.cart_items.map((ci) => ({
    product_id: ci.product_id,
    name: ci.products?.name ?? "Item",
    quantity: ci.quantity,
    price: ci.products?.price ?? null,
    variant: ci.variant ?? undefined
  }));

  const subtotal = items.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0);
  const total = subtotal; // shipping/discounts can be layered in here later

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      cart_id: cart.id,
      items,
      subtotal,
      total,
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
      customer_email: input.customerEmail ?? null,
      address: input.address ?? null,
      delivery_date: input.deliveryDate ?? null,
      gift_wrap: input.giftWrap ?? false,
      special_instructions: input.specialInstructions ?? null
    })
    .select("*")
    .single();

  if (error || !order) throw new Error("Could not create order");

  const { message, whatsappUrl } = buildWhatsAppMessage(order as Order);

  await supabase.from("orders").update({ whatsapp_message: message }).eq("id", order.id);
  await clearCart(input.sessionId);

  return { order: { ...order, whatsapp_message: message } as Order, whatsappUrl };
}

export async function getOrderById(id: string): Promise<Order | null> {
  const supabase = createAdminSupabase();
  const { data } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  return data as Order | null;
}
```

## File: ./karigari-ecommerce/lib/api/wishlist.ts
```ts
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { WishlistItem } from "@/types";

export async function getWishlist(sessionId: string): Promise<WishlistItem[]> {
  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("wishlists")
    .select("*, products(*)")
    .eq("session_id", sessionId);

  if (error) throw new Error("Could not load wishlist");
  return (data ?? []) as WishlistItem[];
}

/** Adds the product if not already saved, otherwise removes it. Returns the new state. */
export async function toggleWishlistItem(sessionId: string, productId: string) {
  const supabase = createAdminSupabase();

  const { data: existing } = await supabase
    .from("wishlists")
    .select("id")
    .eq("session_id", sessionId)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from("wishlists").delete().eq("id", existing.id);
    if (error) throw new Error("Could not remove from wishlist");
    return { saved: false };
  }

  const { error } = await supabase
    .from("wishlists")
    .insert({ session_id: sessionId, product_id: productId });
  if (error) throw new Error("Could not add to wishlist");
  return { saved: true };
}
```

## File: ./karigari-ecommerce/lib/api/cart.ts
```ts
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { Cart, CartItemVariant } from "@/types";

async function getOrCreateCart(sessionId: string) {
  const supabase = createAdminSupabase();

  const { data: existing } = await supabase
    .from("carts")
    .select("id")
    .eq("session_id", sessionId)
    .maybeSingle();

  if (existing) return existing.id as string;

  const { data: created, error } = await supabase
    .from("carts")
    .insert({ session_id: sessionId })
    .select("id")
    .single();

  if (error || !created) throw new Error("Could not create cart");
  return created.id as string;
}

export async function getCart(sessionId: string): Promise<Cart | null> {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { data: items, error } = await supabase
    .from("cart_items")
    .select("*, products(*)")
    .eq("cart_id", cartId);

  if (error) throw new Error("Could not load cart");

  return { id: cartId, session_id: sessionId, cart_items: items ?? [] };
}

export async function addOrUpdateCartItem(
  sessionId: string,
  productId: string,
  quantity: number,
  variant?: CartItemVariant
) {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { error } = await supabase
    .from("cart_items")
    .upsert(
      { cart_id: cartId, product_id: productId, quantity, variant: variant ?? {} },
      { onConflict: "cart_id,product_id,variant" }
    );
  if (error) throw new Error("Could not add/update cart item");

  return getCart(sessionId);
}

export async function removeCartItem(sessionId: string, cartItemId: string) {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", cartItemId)
    .eq("cart_id", cartId); // ensures a session can only delete its own items

  if (error) throw new Error("Could not remove cart item");
  return getCart(sessionId);
}

export async function clearCart(sessionId: string) {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { error } = await supabase.from("cart_items").delete().eq("cart_id", cartId);
  if (error) throw new Error("Could not clear cart");
  return getCart(sessionId);
}
```

## File: ./karigari-ecommerce/lib/api/blog.ts
```ts
import { createPublicSupabase } from "@/lib/supabase/public";
import type { BlogPost } from "@/types";

const PAGE_SIZE = 9;

export async function getPublishedPosts({
  page = 1,
  category,
  search
}: {
  page?: number;
  category?: string;
  search?: string;
} = {}) {
  const supabase = createPublicSupabase();
  let query = supabase
    .from("blog_posts")
    .select("*", { count: "exact" })
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString());

  if (category) query = query.eq("category", category);
  if (search) query = query.or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`);

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query
    .order("published_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (error) throw new Error("Could not load blog posts");

  return {
    posts: (data ?? []) as BlogPost[],
    total: count ?? 0,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE))
  };
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .not("published_at", "is", null)
    .maybeSingle();
  return data as BlogPost | null;
}

export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .not("published_at", "is", null)
    .neq("id", post.id)
    .eq("category", post.category)
    .order("published_at", { ascending: false })
    .limit(limit);

  return (data ?? []) as BlogPost[];
}

export async function getAllCategories(): Promise<string[]> {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("category")
    .not("published_at", "is", null)
    .not("category", "is", null);

  return Array.from(new Set((data ?? []).map((p) => p.category as string)));
}
```

## File: ./karigari-ecommerce/lib/seo/schema.ts
```ts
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
```

## File: ./karigari-ecommerce/lib/seo/metadata.ts
```ts
import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/constants/site";

interface PageMetaInput {
  title: string;
  description: string;
  path: string; // e.g. "/products/laddu-gopal-silk-poshak"
  image?: string;
}

export function buildMetadata({ title, description, path, image }: PageMetaInput): Metadata {
  const url = `${SITE_URL}${path}`;
  const ogImage = image ?? `${SITE_URL}/opengraph/default.jpg`;

  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      images: [{ url: ogImage, width: 1200, height: 630 }],
      locale: "en_IN",
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [ogImage]
    }
  };
}
```

## File: ./karigari-ecommerce/lib/constants/site.ts
```ts
export const SITE_NAME = "Karigari by Radha Rani";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.karigaribyradharani.in";

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919999999999";

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
```

## File: ./karigari-ecommerce/lib/constants/giftFinder.ts
```ts
export interface GiftFinderOption {
  label: string;
  value: string; // matches a product tag exactly
}

export const OCCASIONS: GiftFinderOption[] = [
  { label: "Baby Shower & Newborn", value: "occ-baby-shower" },
  { label: "Wedding", value: "occ-wedding" },
  { label: "Housewarming", value: "occ-housewarming" },
  { label: "Festival & Devotional", value: "occ-festival" },
  { label: "Everyday / Just Because", value: "occ-everyday" }
];

export const RECIPIENTS: GiftFinderOption[] = [
  { label: "For Kids", value: "rec-kids" },
  { label: "For Her", value: "rec-her" },
  { label: "For Him", value: "rec-him" },
  { label: "For the Home", value: "rec-home" },
  { label: "For the Temple", value: "rec-temple" }
];

export const FESTIVALS: GiftFinderOption[] = [
  { label: "Diwali", value: "fest-diwali" },
  { label: "Janmashtami", value: "fest-janmashtami" },
  { label: "Rakhi", value: "fest-rakhi" },
  { label: "Karwa Chauth", value: "fest-karwa-chauth" },
  { label: "Christmas", value: "fest-christmas" }
];

export interface BudgetRange {
  label: string;
  value: string;
  min?: number;
  max?: number;
}

export const BUDGETS: BudgetRange[] = [
  { label: "Under ₹500", value: "under-500", max: 500 },
  { label: "₹500 – ₹1,000", value: "500-1000", min: 500, max: 1000 },
  { label: "₹1,000 – ₹2,000", value: "1000-2000", min: 1000, max: 2000 },
  { label: "Above ₹2,000", value: "above-2000", min: 2000 }
];
```

## File: ./karigari-ecommerce/lib/supabase/server.ts
```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Cookie-aware server client — NOT currently used anywhere in this
 * codebase (see lib/supabase/public.ts for why: there's no Supabase Auth
 * here yet, and calling cookies() unnecessarily forces a page out of
 * static rendering). Kept for when real user accounts/sessions are added
 * — that's the point at which a page would need to read an auth cookie,
 * and this is the client for that. Until then, use createPublicSupabase().
 */
export function createServerSupabase() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        }
      }
    }
  );
}
```

## File: ./karigari-ecommerce/lib/supabase/client.ts
```ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

## File: ./karigari-ecommerce/lib/supabase/public.ts
```ts
import { createClient } from "@supabase/supabase-js";

/**
 * The default client for reading public data: products, categories, blog
 * posts. Deliberately NOT cookie-based.
 *
 * Why this matters: this app has no Supabase Auth anywhere (every visitor
 * is anonymous, identified only by a client-generated sessionId used for
 * cart/wishlist — see lib/utils/getClientSessionId.ts). The cookie-based
 * client in ./server.ts exists for a future where real user sessions are
 * added, but using it today has a real cost: merely calling Next's
 * cookies() inside a Server Component silently opts that route out of
 * static rendering into full per-request SSR — which defeats the
 * `revalidate` ISR caching declared on nearly every page, and means an
 * uncached Supabase round-trip on every single page view instead of a
 * served-from-cache static page.
 *
 * It's also required (not just faster) inside generateStaticParams(),
 * which runs at build time before any request exists — calling cookies()
 * there throws outright rather than degrading gracefully.
 *
 * Use createServerSupabase() from ./server.ts only once/if real user
 * sessions exist and a page genuinely needs to read auth cookies.
 */
export function createPublicSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

## File: ./karigari-ecommerce/lib/supabase/admin.ts
```ts
import { createClient } from "@supabase/supabase-js";

/**
 * Server-only client using the service_role key. This bypasses Row Level
 * Security, so it must NEVER be imported from a "use client" component —
 * only from Server Components (page.tsx without "use client") or route
 * handlers under app/api/**\/route.ts, since those never ship to the browser.
 */
export function createAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
```

## File: ./karigari-ecommerce/lib/utils/adminAuth.ts
```ts
/**
 * Minimal password gate for /api/admin/* routes, per the spec's
 * "simple password (environment variable)" requirement. This is
 * intentionally basic — fine for a single shop owner checking orders,
 * not a substitute for real auth if you add staff accounts later.
 */
export function isAuthorizedAdmin(request: Request): boolean {
  const provided = request.headers.get("x-admin-password");
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && provided === expected;
}
```

## File: ./karigari-ecommerce/lib/utils/slugify.ts
```ts
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
```

## File: ./karigari-ecommerce/lib/utils/formatPrice.ts
```ts
export function formatPrice(price: number | null): string {
  if (price === null) return "Custom Quote";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);
}
```

## File: ./karigari-ecommerce/lib/utils/cn.ts
```ts
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
```

## File: ./karigari-ecommerce/lib/utils/getClientSessionId.ts
```ts
"use client";

const STORAGE_KEY = "karigari_session_id";

/** Call this from client components before any cart/wishlist API call. */
export function getClientSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}
```

## File: ./karigari-ecommerce/lib/utils/session.ts
```ts
/**
 * Anonymous cart/wishlist ownership is keyed by a client-generated
 * sessionId (see below for the client helper), passed explicitly in
 * every cart/wishlist/order request rather than relying on cookies —
 * this keeps the same "no auth yet" pattern the custom-orders and
 * contact forms already use, and works the same on a first-party
 * domain or behind a CDN.
 */
export function isValidSessionId(sessionId: unknown): sessionId is string {
  return typeof sessionId === "string" && sessionId.length >= 8 && sessionId.length <= 100;
}
```

## File: ./karigari-ecommerce/lib/utils/extractHeadings.ts
```ts
import { slugify } from "./slugify";

export interface Heading {
  id: string;
  text: string;
  depth: 2 | 3;
}

/**
 * Scans raw MDX/markdown for ## and ### headings and builds a table of
 * contents. IDs are generated with the same slugify() used by the custom
 * h2/h3 renderers passed to MDXRemote, so TOC links land on the right
 * heading. A running "seen" count disambiguates duplicate heading text.
 */
export function extractHeadings(source: string): Heading[] {
  const lines = source.split("\n");
  const seen = new Map<string, number>();
  const headings: Heading[] = [];

  for (const line of lines) {
    const match = /^(##|###)\s+(.*)$/.exec(line.trim());
    if (!match) continue;

    const [, marker, rawText] = match;
    const depth = (marker?.length ?? 2) as 2 | 3;
    const text = (rawText ?? "").trim();
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;

    headings.push({ id, text, depth });
  }

  return headings;
}
```

## File: ./karigari-ecommerce/tailwind.config.ts
```ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#004B49", light: "#C7F8F7", dark: "#002D2B" },
        secondary: { DEFAULT: "#C9A227", light: "#E8C84A", dark: "#A8891E" },
        accent: { DEFAULT: "#D33B36", light: "#F0C2C1", dark: "#982521" },
        bg: { DEFAULT: "#FDFBF7", dark: "#1A1410" },
        surface: { DEFAULT: "#F4F1EA", hover: "#ECE7DC", dark: "#2A221C" },
        ink: { DEFAULT: "#333333", secondary: "#666666", light: "#F5EBE0" },
        border: { DEFAULT: "#E8DDD2", dark: "#3D342C" },
        success: "#5D8A5E",
        warning: "#D4A44A",
        error: "#B34A4A"
      },
      fontFamily: {
        heading: ["var(--font-heading)", "'Cormorant Garamond'", "serif"],
        body: ["var(--font-body)", "Inter", "sans-serif"],
        accent: ["var(--font-accent)", "'Playfair Display'", "serif"],
        num: ["var(--font-num)", "'Space Grotesk'", "sans-serif"]
      },
      borderRadius: {
        xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px", full: "9999px"
      },
      boxShadow: {
        xs: "0 1px 3px rgba(0,0,0,0.06)",
        sm: "0 2px 8px rgba(0,0,0,0.06)",
        md: "0 4px 16px rgba(0,0,0,0.08)",
        lg: "0 8px 32px rgba(0,0,0,0.12)",
        xl: "0 16px 48px rgba(0,0,0,0.16)"
      },
      maxWidth: { container: "1280px" }
    }
  },
  plugins: []
};
export default config;
```

## File: ./lib/context/CartContext.tsx
```tsx
"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Cart, CartItemVariant } from "@/types";
import { getClientSessionId } from "@/lib/utils/getClientSessionId";
import { useToast } from "./ToastContext";

interface CartContextValue {
  cart: Cart | null;
  loading: boolean;
  itemCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (productId: string, quantity?: number, variant?: CartItemVariant) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const { showToast } = useToast();

  const refresh = useCallback(async () => {
    const sessionId = getClientSessionId();
    if (!sessionId) return;
    const res = await fetch(`/api/cart?sessionId=${encodeURIComponent(sessionId)}`);
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addItem = useCallback(
    async (productId: string, quantity = 1, variant?: CartItemVariant) => {
      const sessionId = getClientSessionId();
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, productId, quantity, variant })
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data.cart);
        setDrawerOpen(true);
        showToast("Added to cart");
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback(async (cartItemId: string, quantity: number) => {
    if (!cart) return;
    const item = cart.cart_items.find((i) => i.id === cartItemId);
    if (!item) return;
    const sessionId = getClientSessionId();
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        productId: item.product_id,
        quantity,
        variant: item.variant ?? undefined
      })
    });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, [cart]);

  const removeItem = useCallback(async (cartItemId: string) => {
    const sessionId = getClientSessionId();
    const res = await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, cartItemId })
    });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, []);

  const clearCart = useCallback(async () => {
    const sessionId = getClientSessionId();
    const res = await fetch("/api/cart/clear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId })
    });
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart);
    }
  }, []);

  const itemCount = useMemo(
    () => cart?.cart_items.reduce((sum, i) => sum + i.quantity, 0) ?? 0,
    [cart]
  );
  const subtotal = useMemo(
    () =>
      cart?.cart_items.reduce((sum, i) => sum + (i.products?.price ?? 0) * i.quantity, 0) ?? 0,
    [cart]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount,
        subtotal,
        isDrawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refresh
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
```

## File: ./lib/context/AdminAuthContext.tsx
```tsx
"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "karigari_admin_pw";

interface AdminAuthValue {
  authenticated: boolean;
  checking: boolean;
  error: string | null;
  login: (password: string) => Promise<void>;
  logout: () => void;
  authedFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [password, setPassword] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const verify = useCallback(async (pw: string) => {
    const res = await fetch("/api/admin/stats", { headers: { "x-admin-password": pw } });
    return res.ok;
  }, []);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.sessionStorage.getItem(STORAGE_KEY) : null;
    if (!stored) {
      setChecking(false);
      return;
    }
    verify(stored).then((ok) => {
      if (ok) {
        setPassword(stored);
        setAuthenticated(true);
      } else {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
      setChecking(false);
    });
  }, [verify]);

  const login = useCallback(
    async (pw: string) => {
      setError(null);
      const ok = await verify(pw);
      if (!ok) {
        setError("Incorrect password.");
        return;
      }
      window.sessionStorage.setItem(STORAGE_KEY, pw);
      setPassword(pw);
      setAuthenticated(true);
    },
    [verify]
  );

  const logout = useCallback(() => {
    window.sessionStorage.removeItem(STORAGE_KEY);
    setPassword(null);
    setAuthenticated(false);
  }, []);

  const authedFetch = useCallback(
    (input: string, init: RequestInit = {}) =>
      fetch(input, {
        ...init,
        headers: { ...init.headers, "x-admin-password": password ?? "" }
      }),
    [password]
  );

  return (
    <AdminAuthContext.Provider value={{ authenticated, checking, error, login, logout, authedFetch }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
```

## File: ./lib/context/ToastContext.tsx
```tsx
"use client";

import { createContext, useCallback, useContext, useState } from "react";

interface Toast {
  id: number;
  message: string;
  variant: "success" | "error";
}

interface ToastContextValue {
  showToast: (message: string, variant?: "success" | "error") => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let idCounter = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, variant: "success" | "error" = "success") => {
    const id = ++idCounter;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[400] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:pr-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto rounded-md px-4 py-3 text-sm text-white shadow-lg ${
              toast.variant === "success" ? "bg-success" : "bg-error"
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
```

## File: ./lib/context/WishlistContext.tsx
```tsx
"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { WishlistItem } from "@/types";
import { getClientSessionId } from "@/lib/utils/getClientSessionId";

interface WishlistContextValue {
  items: WishlistItem[];
  loading: boolean;
  isSaved: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const refresh = useCallback(async () => {
    const sessionId = getClientSessionId();
    if (!sessionId) return;
    const res = await fetch(`/api/wishlist?sessionId=${encodeURIComponent(sessionId)}`);
    if (res.ok) {
      const data = await res.json();
      const list = (data.items ?? []) as WishlistItem[];
      setItems(list);
      setSavedIds(new Set(list.map((i) => i.product_id)));
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const toggle = useCallback(
    async (productId: string) => {
      const sessionId = getClientSessionId();
      // optimistic update
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.has(productId) ? next.delete(productId) : next.add(productId);
        return next;
      });

      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, productId })
      });

      if (res.ok) {
        await refresh();
      } else {
        // roll back optimistic update on failure
        await refresh();
      }
    },
    [refresh]
  );

  const isSaved = useCallback((productId: string) => savedIds.has(productId), [savedIds]);

  const value = useMemo(
    () => ({ items, loading, isSaved, toggle, refresh }),
    [items, loading, isSaved, toggle, refresh]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
```

## File: ./lib/api/reviews.ts
```ts
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Review } from "@/types";

export async function getReviewsForProduct(productId: string) {
  // Public read — reviews has a public SELECT RLS policy, so this doesn't
  // need the service-role client. (Fixed while adding the batch function
  // below, which was written correctly the first time — this one had been
  // using the admin client unnecessarily.)
  const supabase = createPublicSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load reviews");

  const reviews = (data ?? []) as Review[];
  const averageRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return { reviews, averageRating, totalReviews: reviews.length };
}

/**
 * Batch rating summaries for a whole product grid in ONE query, not one
 * query per card — the classic N+1 mistake on a listing page. Aggregates
 * client-side rather than adding a Postgres view, since the review volume
 * per page (a few dozen products) makes that unnecessary complexity for now;
 * revisit with a materialized view if the catalog grows into the thousands.
 */
export async function getRatingSummaries(
  productIds: string[]
): Promise<Record<string, { averageRating: number; totalReviews: number }>> {
  if (productIds.length === 0) return {};

  const supabase = createPublicSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .select("product_id, rating")
    .in("product_id", productIds);

  if (error) return {};

  const totals = new Map<string, { sum: number; count: number }>();
  for (const row of data ?? []) {
    const existing = totals.get(row.product_id) ?? { sum: 0, count: 0 };
    existing.sum += row.rating;
    existing.count += 1;
    totals.set(row.product_id, existing);
  }

  const result: Record<string, { averageRating: number; totalReviews: number }> = {};
  for (const [productId, { sum, count }] of totals) {
    result[productId] = { averageRating: sum / count, totalReviews: count };
  }
  return result;
}

export function attachRatings<T extends { id: string }>(
  products: T[],
  ratings: Record<string, { averageRating: number; totalReviews: number }>
): (T & { averageRating?: number; reviewCount?: number })[] {
  return products.map((p) => ({
    ...p,
    averageRating: ratings[p.id]?.averageRating,
    reviewCount: ratings[p.id]?.totalReviews
  }));
}

export async function createReview(input: {
  productId: string;
  name: string;
  rating: number;
  text: string;
}) {
  const supabase = createAdminSupabase();
  const { error } = await supabase.from("reviews").insert({
    product_id: input.productId,
    name: input.name,
    rating: input.rating,
    text: input.text,
    is_verified: false
  });
  if (error) throw new Error("Could not save review");
}
```

## File: ./lib/api/orders.ts
```ts
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { CreateOrderInput, Order, OrderLineItem } from "@/types";
import { getCart, clearCart } from "./cart";
import { SITE_NAME, buildWhatsAppLink } from "@/lib/constants/site";

export function buildWhatsAppMessage(order: {
  id: string;
  items: OrderLineItem[];
  total: number;
  customer_name: string;
  customer_phone: string;
  address?: { line1: string; city: string; state: string; pincode: string } | null;
  delivery_date?: string | null;
  special_instructions?: string | null;
}) {
  const itemLines = order.items
    .map((i) => `- ${i.name} x${i.quantity}${i.price ? ` (₹${i.price * i.quantity})` : " (custom quote)"}`)
    .join("\n");

  const lines = [
    `Hello ${SITE_NAME} 🌸,`,
    "I'd like to place an order.",
    `Order #: ${order.id.slice(0, 8).toUpperCase()}`,
    "Items:",
    itemLines,
    `Total: ₹${order.total}`,
    `Name: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`
  ];
  if (order.address) {
    lines.push(`Address: ${order.address.line1}, ${order.address.city}, ${order.address.state} ${order.address.pincode}`);
  }
  if (order.delivery_date) lines.push(`Delivery by: ${order.delivery_date}`);
  if (order.special_instructions) lines.push(`Custom requests: ${order.special_instructions}`);

  const message = lines.join("\n");
  return { message, whatsappUrl: buildWhatsAppLink(message) };
}

export async function createOrderFromCart(input: CreateOrderInput) {
  const supabase = createAdminSupabase();
  const cart = await getCart(input.sessionId);

  if (!cart || cart.cart_items.length === 0) {
    throw new Error("Cart is empty");
  }

  const items: OrderLineItem[] = cart.cart_items.map((ci) => ({
    product_id: ci.product_id,
    name: ci.products?.name ?? "Item",
    quantity: ci.quantity,
    price: ci.products?.price ?? null,
    variant: ci.variant ?? undefined
  }));

  const subtotal = items.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0);
  const total = subtotal; // shipping/discounts can be layered in here later

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      cart_id: cart.id,
      items,
      subtotal,
      total,
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
      customer_email: input.customerEmail ?? null,
      address: input.address ?? null,
      delivery_date: input.deliveryDate ?? null,
      gift_wrap: input.giftWrap ?? false,
      special_instructions: input.specialInstructions ?? null
    })
    .select("*")
    .single();

  if (error || !order) throw new Error("Could not create order");

  const { message, whatsappUrl } = buildWhatsAppMessage(order as Order);

  await supabase.from("orders").update({ whatsapp_message: message }).eq("id", order.id);
  await clearCart(input.sessionId);

  return { order: { ...order, whatsapp_message: message } as Order, whatsappUrl };
}

export async function getOrderById(id: string): Promise<Order | null> {
  const supabase = createAdminSupabase();
  const { data } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  return data as Order | null;
}
```

## File: ./lib/api/wishlist.ts
```ts
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { WishlistItem } from "@/types";

export async function getWishlist(sessionId: string): Promise<WishlistItem[]> {
  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("wishlists")
    .select("*, products(*)")
    .eq("session_id", sessionId);

  if (error) throw new Error("Could not load wishlist");
  return (data ?? []) as WishlistItem[];
}

/** Adds the product if not already saved, otherwise removes it. Returns the new state. */
export async function toggleWishlistItem(sessionId: string, productId: string) {
  const supabase = createAdminSupabase();

  const { data: existing } = await supabase
    .from("wishlists")
    .select("id")
    .eq("session_id", sessionId)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from("wishlists").delete().eq("id", existing.id);
    if (error) throw new Error("Could not remove from wishlist");
    return { saved: false };
  }

  const { error } = await supabase
    .from("wishlists")
    .insert({ session_id: sessionId, product_id: productId });
  if (error) throw new Error("Could not add to wishlist");
  return { saved: true };
}
```

## File: ./lib/api/cart.ts
```ts
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { Cart, CartItemVariant } from "@/types";

async function getOrCreateCart(sessionId: string) {
  const supabase = createAdminSupabase();

  const { data: existing } = await supabase
    .from("carts")
    .select("id")
    .eq("session_id", sessionId)
    .maybeSingle();

  if (existing) return existing.id as string;

  const { data: created, error } = await supabase
    .from("carts")
    .insert({ session_id: sessionId })
    .select("id")
    .single();

  if (error || !created) throw new Error("Could not create cart");
  return created.id as string;
}

export async function getCart(sessionId: string): Promise<Cart | null> {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { data: items, error } = await supabase
    .from("cart_items")
    .select("*, products(*)")
    .eq("cart_id", cartId);

  if (error) throw new Error("Could not load cart");

  return { id: cartId, session_id: sessionId, cart_items: items ?? [] };
}

export async function addOrUpdateCartItem(
  sessionId: string,
  productId: string,
  quantity: number,
  variant?: CartItemVariant
) {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { error } = await supabase
    .from("cart_items")
    .upsert(
      { cart_id: cartId, product_id: productId, quantity, variant: variant ?? {} },
      { onConflict: "cart_id,product_id,variant" }
    );
  if (error) throw new Error("Could not add/update cart item");

  return getCart(sessionId);
}

export async function removeCartItem(sessionId: string, cartItemId: string) {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", cartItemId)
    .eq("cart_id", cartId); // ensures a session can only delete its own items

  if (error) throw new Error("Could not remove cart item");
  return getCart(sessionId);
}

export async function clearCart(sessionId: string) {
  const supabase = createAdminSupabase();
  const cartId = await getOrCreateCart(sessionId);

  const { error } = await supabase.from("cart_items").delete().eq("cart_id", cartId);
  if (error) throw new Error("Could not clear cart");
  return getCart(sessionId);
}
```

## File: ./lib/api/products.ts
```ts
import { cache } from "react";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { Product } from "@/types";

/**
 * Wrapped in React's cache() because this is called twice per request —
 * once from generateMetadata, once from the page component — and without
 * memoization that's two identical database queries for the same product
 * on every single page view. cache() dedupes by arguments within one
 * render pass (the standard Next.js App Router pattern for this).
 */
export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("slug", slug)
    .single();
  return data as Product | null;
});

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  if (!product.category_id) return [];
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("category_id", product.category_id)
    .eq("in_stock", true)
    .neq("id", product.id)
    .limit(limit);
  return (data as Product[] | null) ?? [];
}
```

## File: ./lib/api/blog.ts
```ts
import { cache } from "react";
import { createPublicSupabase } from "@/lib/supabase/public";
import type { BlogPost } from "@/types";

const PAGE_SIZE = 9;

export async function getPublishedPosts({
  page = 1,
  category,
  search
}: {
  page?: number;
  category?: string;
  search?: string;
} = {}) {
  const supabase = createPublicSupabase();
  let query = supabase
    .from("blog_posts")
    .select("*", { count: "exact" })
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString());

  if (category) query = query.eq("category", category);
  if (search) query = query.or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`);

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query
    .order("published_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (error) throw new Error("Could not load blog posts");

  return {
    posts: (data ?? []) as BlogPost[],
    total: count ?? 0,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE))
  };
}

// Wrapped in cache() — called from both generateMetadata and the page
// component; without memoization that's two identical queries per request.
export const getPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .not("published_at", "is", null)
    .maybeSingle();
  return data as BlogPost | null;
});

export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .not("published_at", "is", null)
    .neq("id", post.id)
    .eq("category", post.category)
    .order("published_at", { ascending: false })
    .limit(limit);

  return (data ?? []) as BlogPost[];
}

export async function getAllCategories(): Promise<string[]> {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("blog_posts")
    .select("category")
    .not("published_at", "is", null)
    .not("category", "is", null);

  return Array.from(new Set((data ?? []).map((p) => p.category as string)));
}
```

## File: ./lib/seo/schema.ts
```ts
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
```

## File: ./lib/seo/metadata.ts
```ts
import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/constants/site";

interface PageMetaInput {
  title: string;
  description: string;
  path: string; // e.g. "/products/laddu-gopal-silk-poshak"
  image?: string;
}

export function buildMetadata({ title, description, path, image }: PageMetaInput): Metadata {
  const url = `${SITE_URL}${path}`;
  const ogImage = image ?? `${SITE_URL}/opengraph/default.jpg`;

  return {
    // NOT `${title} | ${SITE_NAME}` — the root layout's title.template
    // ("%s | Karigari by Radha Rani") already appends the brand name to
    // whatever plain string this resolves to. Appending it here too
    // produced "Product Name | Karigari by Radha Rani | Karigari by Radha
    // Rani" on every single page — confirmed live on the deployed site.
    // openGraph/twitter titles below correctly keep the explicit suffix,
    // since those fields are NOT affected by the root template at all.
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      images: [{ url: ogImage, width: 1200, height: 630 }],
      locale: "en_IN",
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [ogImage]
    }
  };
}
```

## File: ./lib/constants/site.ts
```ts
export const SITE_NAME = "Karigari by Radha Rani";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.karigaribyradharani.in";

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919999999999";

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
```

## File: ./lib/constants/giftFinder.ts
```ts
export interface GiftFinderOption {
  label: string;
  value: string; // matches a product tag exactly
}

export const OCCASIONS: GiftFinderOption[] = [
  { label: "Baby Shower & Newborn", value: "occ-baby-shower" },
  { label: "Wedding", value: "occ-wedding" },
  { label: "Housewarming", value: "occ-housewarming" },
  { label: "Festival & Devotional", value: "occ-festival" },
  { label: "Everyday / Just Because", value: "occ-everyday" }
];

export const RECIPIENTS: GiftFinderOption[] = [
  { label: "For Kids", value: "rec-kids" },
  { label: "For Her", value: "rec-her" },
  { label: "For Him", value: "rec-him" },
  { label: "For the Home", value: "rec-home" },
  { label: "For the Temple", value: "rec-temple" }
];

export const FESTIVALS: GiftFinderOption[] = [
  { label: "Diwali", value: "fest-diwali" },
  { label: "Janmashtami", value: "fest-janmashtami" },
  { label: "Rakhi", value: "fest-rakhi" },
  { label: "Karwa Chauth", value: "fest-karwa-chauth" },
  { label: "Christmas", value: "fest-christmas" }
];

export interface BudgetRange {
  label: string;
  value: string;
  min?: number;
  max?: number;
}

export const BUDGETS: BudgetRange[] = [
  { label: "Under ₹500", value: "under-500", max: 500 },
  { label: "₹500 – ₹1,000", value: "500-1000", min: 500, max: 1000 },
  { label: "₹1,000 – ₹2,000", value: "1000-2000", min: 1000, max: 2000 },
  { label: "Above ₹2,000", value: "above-2000", min: 2000 }
];
```

## File: ./lib/supabase/server.ts
```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Cookie-aware server client — NOT currently used anywhere in this
 * codebase (see lib/supabase/public.ts for why: there's no Supabase Auth
 * here yet, and calling cookies() unnecessarily forces a page out of
 * static rendering). Kept for when real user accounts/sessions are added
 * — that's the point at which a page would need to read an auth cookie,
 * and this is the client for that. Until then, use createPublicSupabase().
 */
export function createServerSupabase() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        }
      }
    }
  );
}
```

## File: ./lib/supabase/client.ts
```ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

## File: ./lib/supabase/public.ts
```ts
import { createClient } from "@supabase/supabase-js";

/**
 * The default client for reading public data: products, categories, blog
 * posts. Deliberately NOT cookie-based.
 *
 * Why this matters: this app has no Supabase Auth anywhere (every visitor
 * is anonymous, identified only by a client-generated sessionId used for
 * cart/wishlist — see lib/utils/getClientSessionId.ts). The cookie-based
 * client in ./server.ts exists for a future where real user sessions are
 * added, but using it today has a real cost: merely calling Next's
 * cookies() inside a Server Component silently opts that route out of
 * static rendering into full per-request SSR — which defeats the
 * `revalidate` ISR caching declared on nearly every page, and means an
 * uncached Supabase round-trip on every single page view instead of a
 * served-from-cache static page.
 *
 * It's also required (not just faster) inside generateStaticParams(),
 * which runs at build time before any request exists — calling cookies()
 * there throws outright rather than degrading gracefully.
 *
 * Use createServerSupabase() from ./server.ts only once/if real user
 * sessions exist and a page genuinely needs to read auth cookies.
 */
export function createPublicSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

## File: ./lib/supabase/admin.ts
```ts
import { createClient } from "@supabase/supabase-js";

/**
 * Server-only client using the service_role key. This bypasses Row Level
 * Security, so it must NEVER be imported from a "use client" component —
 * only from Server Components (page.tsx without "use client") or route
 * handlers under app/api/**\/route.ts, since those never ship to the browser.
 */
export function createAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
```

## File: ./lib/utils/adminAuth.ts
```ts
/**
 * Minimal password gate for /api/admin/* routes, per the spec's
 * "simple password (environment variable)" requirement. This is
 * intentionally basic — fine for a single shop owner checking orders,
 * not a substitute for real auth if you add staff accounts later.
 */
export function isAuthorizedAdmin(request: Request): boolean {
  const provided = request.headers.get("x-admin-password");
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && provided === expected;
}
```

## File: ./lib/utils/slugify.ts
```ts
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
```

## File: ./lib/utils/formatPrice.ts
```ts
export function formatPrice(price: number | null): string {
  if (price === null) return "Custom Quote";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);
}
```

## File: ./lib/utils/cn.ts
```ts
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
```

## File: ./lib/utils/getClientSessionId.ts
```ts
"use client";

const STORAGE_KEY = "karigari_session_id";

/** Call this from client components before any cart/wishlist API call. */
export function getClientSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}
```

## File: ./lib/utils/session.ts
```ts
/**
 * Anonymous cart/wishlist ownership is keyed by a client-generated
 * sessionId (see below for the client helper), passed explicitly in
 * every cart/wishlist/order request rather than relying on cookies —
 * this keeps the same "no auth yet" pattern the custom-orders and
 * contact forms already use, and works the same on a first-party
 * domain or behind a CDN.
 */
export function isValidSessionId(sessionId: unknown): sessionId is string {
  return typeof sessionId === "string" && sessionId.length >= 8 && sessionId.length <= 100;
}
```

## File: ./lib/utils/extractHeadings.ts
```ts
import { slugify } from "./slugify";

export interface Heading {
  id: string;
  text: string;
  depth: 2 | 3;
}

/**
 * Scans raw MDX/markdown for ## and ### headings and builds a table of
 * contents. IDs are generated with the same slugify() used by the custom
 * h2/h3 renderers passed to MDXRemote, so TOC links land on the right
 * heading. A running "seen" count disambiguates duplicate heading text.
 */
export function extractHeadings(source: string): Heading[] {
  const lines = source.split("\n");
  const seen = new Map<string, number>();
  const headings: Heading[] = [];

  for (const line of lines) {
    const match = /^(##|###)\s+(.*)$/.exec(line.trim());
    if (!match) continue;

    const [, marker, rawText] = match;
    const depth = (marker?.length ?? 2) as 2 | 3;
    const text = (rawText ?? "").trim();
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;

    headings.push({ id, text, depth });
  }

  return headings;
}
```

## File: ./tailwind.config.ts
```ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#F2FBFB",
          100: "#C7F8F7",
          DEFAULT: "#004B49",
          light: "#C7F8F7",
          dark: "#002D2B"
        },
        secondary: {
          50: "#FBF8EE",
          100: "#F5ECD0",
          DEFAULT: "#C9A227",
          light: "#E8C84A",
          dark: "#A8891E"
        },
        accent: {
          50: "#FDF2F2",
          100: "#F8D8D6",
          DEFAULT: "#D33B36",
          light: "#F0C2C1",
          dark: "#982521"
        },
        bg: { DEFAULT: "#FDFBF7", dark: "#1A1410" },
        surface: { DEFAULT: "#F4F1EA", hover: "#ECE7DC", dark: "#2A221C" },
        ink: {
          950: "#1A1A1A",
          900: "#2B2B2B",
          800: "#404040",
          700: "#5A5A5A",
          600: "#757575",
          500: "#9A9A9A",
          DEFAULT: "#333333",
          secondary: "#666666",
          light: "#F5EBE0"
        },
        border: { DEFAULT: "#E8DDD2", dark: "#3D342C" },
        success: "#5D8A5E",
        warning: "#D4A44A",
        error: "#B34A4A"
      },
      fontFamily: {
        heading: ["var(--font-heading)", "'Cormorant Garamond'", "serif"],
        body: ["var(--font-body)", "Inter", "sans-serif"],
        accent: ["var(--font-accent)", "'Playfair Display'", "serif"],
        num: ["var(--font-num)", "'Space Grotesk'", "sans-serif"]
      },
      borderRadius: {
        xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px", full: "9999px"
      },
      boxShadow: {
        xs: "0 1px 3px rgba(0,0,0,0.06)",
        sm: "0 2px 8px rgba(0,0,0,0.06)",
        md: "0 4px 16px rgba(0,0,0,0.08)",
        lg: "0 8px 32px rgba(0,0,0,0.12)",
        xl: "0 16px 48px rgba(0,0,0,0.16)"
      },
      maxWidth: { container: "1280px" }
    }
  },
  plugins: []
};
export default config;
```

