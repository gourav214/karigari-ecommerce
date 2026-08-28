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
        <span className="eyebrow justify-center">The Journal</span>
        <h1 className="mt-4">Karigari Blog</h1>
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
          className="input"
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
