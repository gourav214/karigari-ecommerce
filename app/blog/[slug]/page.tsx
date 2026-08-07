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
